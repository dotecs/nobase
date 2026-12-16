import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CommunityPost } from '@/components/transferdesk/Community';
import { CommentForm, DeleteForm, ReportForm } from '@/components/transferdesk/CommunityForms';
import { community } from '@/content/transferdesk/community';
import { currentMe, readComments, readPost } from '@/lib/transferdesk/community';
import { pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible, href } from '@/lib/transferdesk/settings';
import { removeItem, report, writeComment } from '../actions';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ reported?: string }> };
async function load({ params }: Props) {
  const id = Number((await params).id);
  return contentVisible(community.status) && Number.isSafeInteger(id) && id > 0 ? readPost(id) : null;
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await load(props).catch(() => null);
  if (!post || post.status !== 'visible') return { title: '볼 수 없는 글', robots: { index: false } };
  const metadata = pageMetadata(`/community/${post.id}`, post.title!, post.body!.replace(/\s+/g, ' ').slice(0, 120));
  // 너무 짧은 글은 검색에 내지 않는다.
  return [...post.body!].length < 20 ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}
export default async function Page(props: Props) {
  const post = await load(props);
  if (!post) notFound();
  const [comments, { signedIn, me }, query] = await Promise.all([readComments(post.id), currentMe(), props.searchParams]);
  const canWrite = !!me && !me.restricted_until;
  return <CommunityPost post={post} comments={comments} me={me} signedIn={signedIn} reported={query.reported === '1'}
    tools={post.mine ? <>{canWrite && <a href={href(`/community/${post.id}/edit`)}>고치기</a>}<DeleteForm action={removeItem} kind="post" id={post.id} postId={post.id}/></> : canWrite && <ReportForm action={report} kind="post" id={post.id} postId={post.id}/>}
    commentTools={comment => comment.mine ? <DeleteForm action={removeItem} kind="comment" id={comment.id} postId={post.id}/> : canWrite && <ReportForm action={report} kind="comment" id={comment.id} postId={post.id}/>}
    commentForm={<CommentForm key={comments.at(-1)?.id ?? 0} action={writeComment} postId={post.id}/>}/>;
}
