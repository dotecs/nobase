import Link from 'next/link';
import type { ReactNode } from 'react';
import { contact } from '@/content/contact';
import { hub, pages, notice, type Page } from '@/content/ssit/pages';
import { fact, pathFor, shortValue, visible } from '@/lib/ssit/content';
import { jsonLd } from '@/lib/ssit/seo';
import s from './ssit.module.css';

// 정적 레이아웃에서는 하위 경로를 알 수 없어 각 페이지가 현재 항목을 전달한다.
export function Shell({ page, children }: { page?: Page; children: ReactNode }) {
  const links = pages.filter(visible).map(item =>
    <a key={item.slug} href={pathFor(item)} aria-current={page === item ? 'page' : undefined}>{item.menu}</a>
  );
  return <>
    {page && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(page) }} />}
    <header className={s.header}><div className={s.wrap}>
      <div className={s.brandRow}>
        <a className={s.wordmark} href={visible(hub) ? '/ssit' : '/'}>씻고<small>SSIT GO</small></a>
        <span className={s.tagline}>우리가 알고 싶은 SSIT의 모든 것</span>
      </div>
      {!!links.length && <nav className={s.mainNav} aria-label="주 메뉴">{links}</nav>}
    </div></header>
    <main id="si-main" tabIndex={-1}>{children}</main>
  </>;
}

export type Figure = { label: string; value: string | number; basis?: string | null };

export const factFigure = (id: string): Figure =>
  ({ label: fact(id).label, value: shortValue(id), basis: fact(id).basis });

export function Figures({ items }: { items: Figure[] }) {
  return <dl className={s.figures}>{items.map(({ label, value, basis }) =>
    <div key={label}><dt>{label}</dt><dd>{value}{basis && <small className={s.sub}>{basis} 기준</small>}</dd></div>
  )}</dl>;
}

export function Caution({ checked }: { checked: string }) {
  return <div className={s.notice}>
    <p>{notice}</p><p className={s.muted}>마지막으로 확인한 날 {checked}</p>
  </div>;
}

export function FreeLessons() {
  return <aside className={s.freeLessons} aria-label="무료 강의">
    <Link prefetch={false} href="/free">수학을 처음부터 다시 시작한다면 · 무료 강의 보기</Link>
  </aside>;
}

export function Footer() {
  return <footer className={s.footer}><div className={s.wrap}>
    <p>{notice}</p>
    <div className={s.footerTop}>
      <p>운영 노베이스구조대</p>
      <nav aria-label="바로가기와 문의">
        <Link prefetch={false} href="/">노베이스구조대</Link><Link prefetch={false} href="/free">무료 강의</Link>
        <Link prefetch={false} href="/terms">이용약관</Link><Link prefetch={false} href="/privacy">개인정보처리방침</Link>
        <a href={contact.href}>{contact.label}</a>
      </nav>
    </div>
    <p className={s.footerInfo}><span>상호 도텍</span><span>대표 한철민</span>
      <span>사업자등록번호 603-18-99267</span><span>통신판매 2020-수원장안-1017</span></p>
    <p className={s.footerCopy}>© {new Date().getFullYear()} NOBASE</p>
  </div></footer>;
}
