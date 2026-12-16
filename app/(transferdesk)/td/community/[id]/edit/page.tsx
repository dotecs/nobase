import { notFound } from 'next/navigation';
import { CommunityShell } from '@/components/transferdesk/Community';
import { PostForm } from '@/components/transferdesk/CommunityForms';
import { readPost } from '@/lib/transferdesk/community';
import { requireMember } from '@/lib/transferdesk/member';
import { editPost } from '../../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: '글 고치기', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  await requireMember(`/community/${id}/edit`);
  const post = await readPost(id);
  if (!post?.mine || post.status !== 'visible') notFound();
  return <CommunityShell title="글 고치기"><PostForm action={editPost} post={{ id, tag: post.tag, title: post.title!, body: post.body! }}/></CommunityShell>;
}
