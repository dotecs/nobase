import { notFound } from 'next/navigation';
import { GuidePage } from '@/components/transferdesk/GuidePage';
import { loadContent, visibleGuides } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';

import { pageMetadata, guideStructuredData } from '@/lib/transferdesk/seo';
import { StructuredData } from '@/components/transferdesk/StructuredData';

export const dynamicParams = false;
export function generateStaticParams() { return visibleGuides().map(g => ({ slug: g.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = visibleGuides().find(g => g.slug === slug);
  return guide ? pageMetadata(`/guide/${guide.slug}`, guide.title, guide.description || guide.answer, guide) : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { guides } = loadContent();
  const guide = guides.find(g => g.slug === slug);
  if (!guide || !contentVisible(guide.status)) notFound();
  return <><StructuredData data={guideStructuredData(guide)}/><GuidePage guide={guide} guides={guides}/></>;
}
