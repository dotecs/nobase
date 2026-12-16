import { notFound } from 'next/navigation';
import { ReportQueue } from '@/components/transferdesk/Community';
import { OperateForm } from '@/components/transferdesk/CommunityForms';
import { community } from '@/content/transferdesk/community';
import { call, type QueueItem } from '@/lib/transferdesk/community';
import { contentVisible } from '@/lib/transferdesk/settings';
import { operate } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: '신고 확인', robots: { index: false } };
export default async function Page() {
  if (!contentVisible(community.status)) notFound();
  // 운영자가 아니면 이 화면이 있다는 것도 알리지 않는다. 판정은 DB가 한다.
  if (!await call<boolean>('community_is_operator').catch(() => false)) notFound();
  const items = await call<QueueItem[]>('community_admin_queue');
  return <ReportQueue items={items} operate={item => <OperateForm action={operate} kind={item.kind} id={item.id} status={item.status} restricted={!!item.restricted_until}/>}/>;
}
