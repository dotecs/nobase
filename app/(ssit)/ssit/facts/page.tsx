import { notFound } from 'next/navigation';
import { FactsPage } from '@/components/ssit/FactsPage';
import { factsPage } from '@/content/ssit/pages';
import { metadataFor } from '@/lib/ssit/seo';
import { visible } from '@/lib/ssit/content';

export const metadata = metadataFor(factsPage);

export default function Page() {
  if (!visible(factsPage)) notFound();
  return <FactsPage />;
}
