import { notFound } from 'next/navigation';
import { loadContent } from '@/lib/transferdesk/content';
import { contentVisible } from '@/lib/transferdesk/settings';
import { GlossaryPage } from '@/components/transferdesk/GlossaryPage';
export const metadata = { title: '편입 용어 사전' };
export default function Page() {
  const { glossary, guides } = loadContent();
  if (!contentVisible(glossary.status)) notFound();
  return <GlossaryPage glossary={glossary} guides={guides}/>;
}
