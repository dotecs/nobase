import { notFound } from 'next/navigation';
import { loadContent } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';
import { Breadcrumb, ReadingPage } from '@/components/transferdesk/Shared';
import { ArticleBody } from '@/components/transferdesk/ArticleBody';
export const metadata = { title: '운영 원칙' };
export default function Page() {
  const { about } = loadContent();
  if (!contentVisible(about.status)) notFound();
  return <ReadingPage><Breadcrumb title={about.title}/><h1>{about.title}</h1><ArticleBody body={about.body}/></ReadingPage>;
}
