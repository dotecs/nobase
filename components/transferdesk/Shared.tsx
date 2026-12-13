import type { ReactNode } from 'react';
import { contentVisible, href, freeHref, settings } from '@/lib/transferdesk/settings';
import { crosstab, majorTable } from '@/content/transferdesk/crosstab/meta';
import type { LineId } from '@/content/transferdesk/lines';
import { lineById } from '@/content/transferdesk/lines';
import styles from './transferdesk.module.css';

const navigation = [['노선도', '/#route-map'], ['입학처 소식', '/notices'], ['학교별 전형', '/univ'], ['교차표', '/table'], ['용어 사전', '/glossary'], ['운영 원칙', '/about']];
export function Navigation() { return <>{navigation.filter(([, path]) => (path !== '/univ' || contentVisible(crosstab.status)) && (path !== '/table' || contentVisible(majorTable.status))).map(([label, path]) => <a href={href(path)} key={path}>{label}</a>)}</>; }
export function Header() { return <header className={styles.header}><div className={styles.headerInner}>
  <a className={styles.wordmark} href={href('/')}>환승안내소</a>
  <nav className={styles.desktopNav} aria-label="주 메뉴"><Navigation/></nav>
  <details className={styles.mobileNav}><summary aria-label="메뉴"><span aria-hidden="true">☰</span></summary><nav aria-label="휴대전화 주 메뉴"><Navigation/></nav></details>
</div></header>; }
export function Footer() { return <footer className={styles.footer}><p>{settings.operator}</p><div><a href={href('/about')}>운영 원칙</a>{settings.contact && <a href={`mailto:${settings.contact}`}>고쳐 달라고 알리기</a>}<span>© 환승안내소</span></div></footer>; }
export function FreeLessons({ campaign }: { campaign: string }) { return <aside className={styles.freeLessons} aria-label="무료 강의 안내"><a href={freeHref(campaign)}>{settings.freeLabel} <span aria-hidden="true">↗</span></a><p>{settings.freeOperator}</p></aside>; }
export function Breadcrumb({ title, line, parent }: { title: string; line?: LineId; parent?: { title: string; path: string } }) {
  return <nav className={styles.breadcrumb} aria-label="현재 위치"><ol><li><a href={href('/')}>환승안내소</a></li>{line && <li><a href={href(`/#line-${line}`)}><Badge line={line}/> {lineById(line).name}</a></li>}{parent && <li><a href={href(parent.path)}>{parent.title}</a></li>}<li aria-current="page">{title}</li></ol></nav>;
}
export function Badge({ line }: { line: LineId }) { return <span className={styles.badge} data-line={line}>{lineById(line).number}</span>; }
export function ReadingPage({ children }: { children: ReactNode }) { return <main id="td-main" className={styles.reading}>{children}</main>; }
export function MissingContent() { return <ReadingPage><h1>페이지를 찾을 수 없습니다</h1><p>아직 준비 중이거나 없는 주소입니다.</p><p><a href={href('/')}>노선도로 돌아가기</a></p></ReadingPage>; }
