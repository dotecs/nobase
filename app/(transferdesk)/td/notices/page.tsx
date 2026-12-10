import { notFound } from 'next/navigation';
import { loadContent } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';
import { NoticesPage } from '@/components/transferdesk/NoticesPage';
export const revalidate = 86400;
export const metadata = { title: '대학 입학처 편입 소식' };
export default function Page() {
  const { notices } = loadContent();
  if (!contentVisible(notices.status)) notFound();
  return <NoticesPage notices={notices}/>;
}
