import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Header from '@/components/Header/Header';
import SectionNav from '@/components/SectionNav/SectionNav';
import { mainNavigation, type MainNavigationItem } from '@/content/navigation';
import { programs } from '@/content/programs';
import { hub } from '@/content/ssit/pages';
import { getNavigationTrail } from './main-navigation';
import { getCourseNavigation } from './course-navigation';

const location = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => location.pathname, useRouter: () => ({}) }));
vi.mock('@/lib/logout', () => ({ signOutLocal: vi.fn() }));
vi.mock('@/components/Header/AccountDropdown', () => ({ default: () => null }));
vi.mock('@/components/ThemeToggle/ThemeToggle', () => ({ default: () => null }));

const transfer = getCourseNavigation({ id: 'x', slug: 'transfer-math', title: '환승수학' });
const flat = (items: MainNavigationItem[]): MainNavigationItem[] => items.flatMap(item => [item, ...flat(item.children ?? [])]);
const linksIn = (html: string, label: string) => {
  const nav = html.match(new RegExp(`<nav[^>]*aria-label="${label}"[^>]*>([\\s\\S]*?)</nav>`))![1];
  return [...nav.matchAll(/<a[^>]*href="([^"]+)"[^>]*>(?:(?!<\/a>).)*?<span>([^<]+)<\/span>/g)].map(match => ({ href: match[1], label: match[2] }));
};

describe('메인 메뉴와 서브 메뉴', () => {
  it.each(['/', '/courses/transfer-math', '/courses/n-training', '/subjects', '/dashboard'])('%s 에서도 메인 메뉴가 같다', pathname => {
    location.pathname = pathname;
    for (const isLoggedIn of [false, true]) {
      expect(linksIn(renderToStaticMarkup(<Header isLoggedIn={isLoggedIn} />), '주 메뉴'))
        .toEqual(mainNavigation.filter(group => isLoggedIn || !group.memberOnly).flatMap(group => flat(group.items)).filter(item => item.href && !item.comingSoon).map(({ href, label }) => ({ href, label })));
    }
  });
  it('메인 메뉴도 스크롤 링크 없이 페이지로만 이동한다', () => {
    for (const item of mainNavigation.flatMap(group => flat(group.items))) expect(item.href ?? '').not.toContain('#');
  });
  it('프로그램 목록의 과정이 빠짐없이 메뉴에 있다', () => {
    const hrefs = mainNavigation.flatMap(group => flat(group.items)).map(item => item.href);
    for (const program of programs.filter(item => !item.comingSoon)) expect(hrefs).toContain(`/courses/${program.slug}`);
  });
  it.each([
    ['/', ['홈']],
    ['/courses', ['학습 프로그램']],
    ['/courses/n-training/pricing', ['학습 프로그램', '뇌지컬 트레이닝']],
    ['/free', ['학습 프로그램', '뇌지컬 트레이닝']],
    ['/courses/transfer-math', ['학습 프로그램', '환승수학']],
    ['/subjects', ['학습 프로그램', '환승수학']],
    ['/subjects/basic', ['학습 프로그램', '환승수학']],
    ['/courses/some-id/cohorts/some-cohort/curriculum', ['내 강의실']],
    ['/learn/review', ['내 강의실']],
    ['/announcements/1', ['공지사항']],
    ['/terms', []],
  ])('%s 의 현재 위치는 %j', (pathname, labels) => {
    expect(getNavigationTrail(pathname).map(item => item.label)).toEqual(labels);
  });
  it('SSIT HUB 메뉴는 SSIT 허브의 공개 상태와 맞는다', () => {
    const item = mainNavigation.flatMap(group => flat(group.items)).find(entry => entry.href === '/ssit');
    expect(Boolean(item?.comingSoon)).toBe(hub.status !== 'published');
  });
  it('학습 커뮤니티에 환승안내소는 새 탭 링크로, SSIT HUB는 같은 탭 링크로 보인다', () => {
    const html = renderToStaticMarkup(<Header />);
    expect(html).toMatch(/<a href="https:\/\/transferdesk\.net" target="_blank"[^>]*aria-label="환승안내소/);
    expect(html).toContain('학습 커뮤니티');
    expect(html).toContain('SSIT HUB');
    expect(html).toMatch(/<a(?![^>]*target=)[^>]*href="\/ssit"/);
    expect(html).not.toContain('준비 중');
  });
  it('자체 사이드바가 있는 화면만 상단 바를 쓴다', () => {
    expect(renderToStaticMarkup(<Header />)).toContain('data-main-rail');
    expect(renderToStaticMarkup(<Header variant="bar" />)).not.toContain('data-main-rail');
  });
  it('서브 메뉴는 페이지로만 이동하고 현재 페이지를 하나만 표시한다', () => {
    expect(transfer.items.map(item => item.href)).toEqual(['/courses/transfer-math', '/subjects', '/courses/transfer-math/pricing']);
    const training = getCourseNavigation({ id: 'y', slug: 'n-training', title: '뇌지컬 트레이닝' });
    expect(training.items.map(item => item.href)).toEqual(['/courses/n-training', '/free', '/courses/n-training/pricing']);
    for (const item of [...transfer.items, ...training.items]) expect(item.href).not.toContain('#');
    for (const { href } of transfer.items) {
      location.pathname = href;
      const html = renderToStaticMarkup(<SectionNav {...transfer} />);
      expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    }
  });
});
