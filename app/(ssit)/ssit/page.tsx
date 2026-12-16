import { notFound } from 'next/navigation';
import { Hub } from '@/components/ssit/Hub';
import { hub } from '@/content/ssit/pages';
import { visible } from '@/lib/ssit/content';

export default function Page() {
  if (!visible(hub)) notFound();
  return <Hub />;
}
