import { notFound } from 'next/navigation';
import { FactsPage } from '@/components/ssit/FactsPage';
import { factsPage } from '@/content/ssit/pages';
import { visible } from '@/lib/ssit/content';

export default function Page() {
  if (!visible(factsPage)) notFound();
  return <FactsPage />;
}
