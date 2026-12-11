import { notFound } from 'next/navigation';
import { loadContent } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';
import { Breadcrumb, ReadingPage } from '@/components/transferdesk/Shared';
import { ArticleBody } from '@/components/transferdesk/ArticleBody';
import { pageMetadata } from '@/lib/transferdesk/seo';
export function generateMetadata() {
  const { about } = loadContent();
  return pageMetadata('/about', about.title, about.description || '환승안내소의 운영 원칙입니다.');
}
export default function Page() {
  const { about } = loadContent();
  if (!contentVisible(about.status)) notFound();
  return <ReadingPage><Breadcrumb title={about.title}/><h1>{about.title}</h1><ArticleBody body={about.body}/></ReadingPage>;
}
