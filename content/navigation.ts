import type { IconType } from 'react-icons';
import { FiBell, FiBookOpen, FiCompass, FiGrid, FiHome, FiInfo, FiMonitor, FiShuffle, FiTarget, FiUsers } from 'react-icons/fi';
import { programs, type ProgramCategory } from './programs';
import { TRANSFERDESK_ORIGIN } from '@/lib/transferdesk/routing';

export interface MainNavigationItem {
  label: string;
  /** 없으면 하위 메뉴를 묶는 이름으로만 쓴다. http로 시작하면 다른 사이트라서 새 탭으로 연다. */
  href?: string;
  icon: IconType;
  /** 아직 공개하지 않은 페이지. 링크 없이 '준비 중'으로 보인다. */
  comingSoon?: boolean;
  /** href 아래가 아니지만 이 메뉴에 속하는 화면. */
  also?: RegExp;
  children?: MainNavigationItem[];
}
export interface MainNavigationGroup {
  title: string;
  items: MainNavigationItem[];
  /** 로그인한 사람에게만 보인다. */
  memberOnly?: boolean;
}

const programIcons: Record<ProgramCategory, IconType> = { 'ssit-admission': FiTarget, university: FiBookOpen, transfer: FiShuffle };
/** 과정 주소 밖에 있는 하위 페이지. 메인 메뉴에는 따로 두지 않고 과정 위치로 표시한다(링크는 lib/course-navigation.ts). */
const programAreas: Partial<Record<string, RegExp>> = { 'n-training': /^\/free(\/|$)/, 'transfer-math': /^\/subjects(\/|$)/ };

/**
 * 사이트 구조를 그대로 옮긴 메인 메뉴. 여기만 고치면 PC 사이드바와 모바일 메뉴 전체에 반영된다.
 * 과정은 content/programs.ts에서 가져온다. 페이지로 가는 링크만 두고, 수강 조건이 있어 누구에게나 열리지 않는 화면은 내 강의실에서 들어간다.
 */
export const mainNavigation: MainNavigationGroup[] = [
  { title: '둘러보기', items: [
    { label: '홈', href: '/', icon: FiHome },
    { label: '학습 프로그램', href: '/courses', icon: FiGrid,
      children: [...programs].filter(program => !program.comingSoon).sort((a, b) => a.sortOrder - b.sortOrder).map(program => ({
        label: program.title, href: `/courses/${program.slug}`, icon: programIcons[program.category], also: programAreas[program.slug],
      })) },
    { label: '학습 커뮤니티', icon: FiUsers, children: [
      { label: '환승안내소', href: TRANSFERDESK_ORIGIN, icon: FiCompass },
      // 이름은 가제. SSIT 정보 페이지(/ssit)를 공개할 때 comingSoon을 지운다.
      { label: 'SSIT HUB', href: '/ssit', icon: FiInfo, comingSoon: true },
    ] },
  ] },
  { title: '내 학습', memberOnly: true, items: [
    { label: '내 강의실', href: '/dashboard', icon: FiMonitor, also: /^\/(learn|lessons|booking|workbook|courses\/[^/]+\/cohorts)(\/|$)/ },
    { label: '공지사항', href: '/announcements', icon: FiBell },
  ] },
];
