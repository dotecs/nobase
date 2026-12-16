import { notFound } from 'next/navigation';
import { Hub } from '@/components/ssit/Hub';
import { hub } from '@/content/ssit/pages';
import { metadataFor } from '@/lib/ssit/seo';
import { visible } from '@/lib/ssit/content';

export const metadata = metadataFor(hub);

export default function Page() {
  if (!visible(hub)) notFound();
  return <Hub />;
}
