import type { ReactNode } from 'react';
import { contentVisible, href, freeHref, settings } from '@/lib/transferdesk/settings';
import { contact } from '@/content/contact';
import { community, tags } from '@/content/transferdesk/community';
import { crosstab, majorTable } from '@/content/transferdesk/crosstab/meta';
import type { LineId } from '@/content/transferdesk/lines';
import { lineById, lines } from '@/content/transferdesk/lines';
import styles from './transferdesk.module.css';

const navigation = [['질문', '/#route-map'], ['게시판', '/community'], ['입학처 소식', '/notices'], ['학교별 전형', '/univ'], ['교차표', '/table'], ['용어 사전', '/glossary']];
export function Navigation() { return <>{navigation.filter(([, path]) => (path !== '/community' || contentVisible(community.status)) && (path !== '/univ' || contentVisible(crosstab.status)) && (path !== '/table' || contentVisible(majorTable.status))).map(([label, path]) => <a href={href(path)} key={path}>{label}</a>)}</>; }
export function Header() { return <header className={styles.header}>
  <div className={styles.headerInner}>
    <div className={styles.brandRow}><a className={styles.wordmark} href={href('/')}>환승안내소</a><span className={styles.tagline}>편입 정보를 한눈에</span></div>
    <details className={styles.mobileNav}><summary aria-label="메뉴"><span aria-hidden="true">☰</span></summary><nav aria-label="휴대전화 주 메뉴"><Navigation/></nav></details>
  </div>
  <div className={styles.navBar}><nav className={styles.desktopNav} aria-label="주 메뉴"><Navigation/></nav></div>
</header>; }
/** 왼쪽 게시판 목록. 넓은 화면에서만 보인다. */
export function SideMenu() {
  const data = [contentVisible(crosstab.status) && ['학교별 전형', '/univ'], contentVisible(majorTable.status) && ['대학 × 학과 교차표', '/table'], contentVisible(crosstab.status) && ['필기 과목으로 찾기', '/exam-subjects'], ['입학처 소식', '/notices'], ['용어 사전', '/glossary']].filter(Boolean) as string[][];
  return <aside className={styles.sideMenu} aria-label="게시판 목록">
    <h2>질문</h2><ul>{lines.map(line => <li key={line.id}><a href={href(`/#line-${line.id}`)}><Badge line={line.id}/>{line.name}</a></li>)}</ul>
    {contentVisible(community.status) && <><h2>게시판</h2><ul><li><a href={href('/community')}>전체 글</a></li>{tags.map(tag => <li key={tag.id}><a href={`${href('/community')}?tag=${tag.id}`}>{tag.name}</a></li>)}</ul></>}
    <h2>자료</h2><ul>{data.map(([label, path]) => <li key={path}><a href={href(path)}>{label}</a></li>)}</ul>
  </aside>;
}
const NOBASE = 'https://nobase911.com', blank = { target: '_blank', rel: 'noopener noreferrer' };
/** Same legal links and business details as the nobase911.com footer; the two sites share one operator. */
export function Footer() {
  return <footer className={styles.footer}>
    <div className={styles.footerTop}>
      <p>{settings.operator}</p>
      <nav aria-label="약관과 문의"><a href={`${NOBASE}/terms`} {...blank}>이용약관</a><a href={`${NOBASE}/privacy`} {...blank}>개인정보처리방침</a><a href={contact.href} {...blank}>{contact.label}</a><a href={href('/about')}>운영 원칙</a></nav>
    </div>
    <p className={styles.footerInfo}><span>상호 도텍</span><span>대표 한철민</span><span>사업자등록번호 603-18-99267</span><span>통신판매 2020-수원장안-1017</span></p>
    <p className={styles.footerCopy}>© {new Date().getFullYear()} NOBASE</p>
  </footer>;
}
export function FreeLessons({ campaign }: { campaign: string }) { return <aside className={styles.freeLessons} aria-label="무료 강의 안내"><a href={freeHref(campaign)} target="_blank" rel="noopener noreferrer">{settings.freeLabel} <span aria-hidden="true">↗</span></a><p>{settings.freeOperator}</p></aside>; }
export function Breadcrumb({ title, line, parent }: { title: string; line?: LineId; parent?: { title: string; path: string } }) {
  return <nav className={styles.breadcrumb} aria-label="현재 위치"><ol><li><a href={href('/')}>환승안내소</a></li>{line && <li><a href={href(`/#line-${line}`)}><Badge line={line}/> {lineById(line).name}</a></li>}{parent && <li><a href={href(parent.path)}>{parent.title}</a></li>}<li aria-current="page">{title}</li></ol></nav>;
}
export function Badge({ line }: { line: LineId }) { return <span className={styles.badge} data-line={line}>{lineById(line).number}</span>; }
export function ReadingPage({ children }: { children: ReactNode }) { return <main id="td-main" className={styles.reading}>{children}</main>; }
export function MissingContent() { return <ReadingPage><h1>페이지를 찾을 수 없습니다</h1><p>아직 준비 중이거나 없는 주소입니다.</p><p><a href={href('/')}>노선도로 돌아가기</a></p></ReadingPage>; }

/** 대학 교표. 이름이 바로 옆에 있으므로 장식으로 다룬다. */
/** 교표가 없는 학교는 이름 첫 글자를 같은 크기의 칸에 적는다. */
export function SchoolLogo({ logo, name, size = 24 }: { logo?: string; name?: string; size?: number }) {
  if (!logo) return <span className={styles.schoolMark} style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }} aria-hidden="true">{name?.[0]}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={styles.schoolLogo} src={`/transferdesk/logos/${logo}`} alt="" width={size} height={size} style={{ width: size, height: size }} loading="lazy" decoding="async"/>;
}
