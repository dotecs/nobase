import { CommunityShell } from '@/components/transferdesk/Community';
import { PostForm } from '@/components/transferdesk/CommunityForms';
import { tagName } from '@/content/transferdesk/community';
import { requireMember } from '@/lib/transferdesk/member';
import { writePost } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: '글쓰기', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ tag?: string | string[] }> }) {
  await requireMember('/community/write');
  const { tag } = await searchParams;
  return <CommunityShell title="글쓰기"><PostForm action={writePost} tag={typeof tag === 'string' && tagName(tag) ? tag : undefined}/></CommunityShell>;
}
