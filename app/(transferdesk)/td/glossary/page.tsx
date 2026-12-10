import { notFound } from 'next/navigation';
import { loadContent } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';
import { GlossaryPage } from '@/components/transferdesk/GlossaryPage';
import { pageMetadata, glossaryStructuredData } from '@/lib/transferdesk/seo';
import { StructuredData } from '@/components/transferdesk/StructuredData';
export function generateMetadata() { return pageMetadata('/glossary', '편입 용어 사전', loadContent().glossary.intro); }
export default function Page() {
  const { glossary, guides } = loadContent();
  if (!contentVisible(glossary.status)) notFound();
  return <><StructuredData data={glossaryStructuredData(glossary)}/><GlossaryPage glossary={glossary} guides={guides}/></>;
}
