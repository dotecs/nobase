import { Hub } from '@/components/transferdesk/Hub';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { loadContent } from '@/lib/transferdesk/content';
import { hubStructuredData, pageMetadata, siteDescription } from '@/lib/transferdesk/seo';
export const revalidate = 86400;
export const metadata = pageMetadata('/', '환승안내소', siteDescription);
export default function TransferdeskPage() { return <><StructuredData data={hubStructuredData()}/><Hub {...loadContent()}/></>; }
