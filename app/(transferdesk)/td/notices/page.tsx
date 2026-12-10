import { notFound } from 'next/navigation';
import { loadContent } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';
import { NoticesPage } from '@/components/transferdesk/NoticesPage';
export const revalidate = 86400;
import { pageMetadata } from '@/lib/transferdesk/seo';
export const metadata = pageMetadata('/notices', '대학 입학처 편입 소식', '대학 입학처의 편입학 모집요강과 원서접수, 필기시험, 합격자 발표 일정을 확인합니다. 일정은 대학 원문에서 다시 확인하세요.');
export default function Page() {
  const { notices } = loadContent();
  if (!contentVisible(notices.status)) notFound();
  return <NoticesPage notices={notices}/>;
}
