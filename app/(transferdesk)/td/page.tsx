import { Hub } from '@/components/transferdesk/Hub';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { community } from '@/content/transferdesk/community';
import { recentPosts } from '@/lib/transferdesk/community';
import { contentVisible } from '@/lib/transferdesk/settings';
import { loadContent } from '@/lib/transferdesk/content';
import { hubStructuredData, pageMetadata, siteDescription } from '@/lib/transferdesk/seo';
export const revalidate = 86400;
export const metadata = pageMetadata('/', '환승안내소', siteDescription);
export default async function TransferdeskPage() {
  const posts = contentVisible(community.status) ? await recentPosts() : [];
  return <><StructuredData data={hubStructuredData()}/><Hub {...loadContent()} posts={posts}/></>;
}
