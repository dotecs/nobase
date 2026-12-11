import { serializeJsonLd } from '@/lib/transferdesk/seo';
export function StructuredData({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}/>;
}
