import { notFound } from 'next/navigation';
import { DetailPage } from '@/components/ssit/DetailPage';
import { details } from '@/content/ssit/pages';
import { metadataFor } from '@/lib/ssit/seo';
import { visible } from '@/lib/ssit/content';

export const dynamicParams = false;

export function generateStaticParams() {
  return details.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function resolvePage({ params }: Props) {
  const { slug } = await params;
  const page = details.find(item => item.slug === slug);
  if (!page || !visible(page)) notFound();
  return page;
}

export async function generateMetadata(props: Props) {
  return metadataFor(await resolvePage(props));
}

export default async function Page(props: Props) {
  return <DetailPage page={await resolvePage(props)} />;
}
