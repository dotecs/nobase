import type { ReactNode } from 'react';
import { Footer } from '@/components/ssit/Shell';
import s from '@/components/ssit/ssit.module.css';
import { preview, validateContent } from '@/lib/ssit/content';

export default function Layout({ children }: { children: ReactNode }) {
  validateContent();
  return <div className={s.site}>
    <a className={s.skip} href="#si-main">본문으로 건너뛰기</a>
    {preview() && <div className={s.previewNote}>검토용 화면입니다. 공개 전 페이지도 함께 표시합니다.</div>}
    {children}
    <Footer />
  </div>;
}
