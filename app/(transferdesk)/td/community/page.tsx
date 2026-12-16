import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CommunityList } from '@/components/transferdesk/Community';
import { community, tagName } from '@/content/transferdesk/community';
import { currentMe, listPosts } from '@/lib/transferdesk/community';
import { pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

export const dynamic = 'force-dynamic';
type Props = { searchParams: Promise<{ tag?: string | string[]; page?: string | string[] }> };
async function read({ searchParams }: Props) {
  const query = await searchParams, page = Number(query.page);
  return { tag: typeof query.tag === 'string' && tagName(query.tag) ? query.tag : undefined, page: Number.isInteger(page) && page > 1 && page <= 10000 ? page : 1 };
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { tag, page } = await read(props), name = tag ? `${tagName(tag)} 게시판` : '게시판';
  const metadata = pageMetadata('/community', name, '군 복무, 직장, 재학 중처럼 처지가 비슷한 편입 준비생이 서로 묻고 답하는 게시판입니다.');
  // 말머리와 뒤쪽은 첫 목록의 다른 모습이라 따로 싣지 않는다.
  return tag || page > 1 ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}
export default async function Page(props: Props) {
  if (!contentVisible(community.status)) notFound();
  const { tag, page } = await read(props);
  const [posts, { signedIn, me }] = await Promise.all([listPosts(tag, page).catch(() => null), currentMe().catch(() => ({ signedIn: false, me: null }))]);
  return <CommunityList posts={posts} tag={tag} page={page} me={me} signedIn={signedIn}/>;
}
