import { notFound } from 'next/navigation';
import { RulesPage } from '@/components/transferdesk/Community';
import { community } from '@/content/transferdesk/community';
import { pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

export const metadata = pageMetadata('/community/rules', '게시판 이용 규칙', '환승안내소 게시판에서 지킬 것, 신고와 삭제 요청을 다루는 방법입니다.');
export default function Page() {
  if (!contentVisible(community.status)) notFound();
  return <RulesPage/>;
}
