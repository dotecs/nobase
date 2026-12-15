import type { Metadata } from 'next';
import { Header, Footer, SideMenu } from '@/components/transferdesk/Shared';
import styles from '@/components/transferdesk/transferdesk.module.css';
import { loadContent } from '@/lib/transferdesk/content';
import { isPreview } from '@/lib/transferdesk/settings';

export const metadata: Metadata = {
  metadataBase: new URL('https://transferdesk.net'),
  title: { absolute: '환승안내소 | 편입 가이드', template: '%s | 환승안내소' },
  description: '편입을 준비하며 묻게 되는 질문에 하나씩 답합니다.',
  icons: { icon: '/transferdesk/icon.svg', apple: [] },
  robots: { index: !isPreview(), follow: true },
  // 네이버 서치어드바이저 소유 확인. 공개 페이지에 실리는 값이라 비밀이 아니다.
  verification: { other: { 'naver-site-verification': 'f2d5000500fa05de9a9985a61bb1b2976775cc38' } },
};

export default function TransferdeskLayout({ children }: { children: React.ReactNode }) {
  // Also validates unpublished content at build time; a hidden draft must not
  // silently bypass the editorial and related-link checks.
  loadContent();
  return <div className={styles.site}>
    <a className={styles.skip} href="#td-main">본문으로 건너뛰기</a>
    {isPreview() && <div className={styles.previewNote}>검토용 화면입니다. 준비 중인 글도 함께 표시합니다.</div>}
    <Header/><div className={styles.shell}><SideMenu/>{children}</div><Footer/>
  </div>;
}
