import { Hub } from '@/components/transferdesk/Hub';
import { loadContent } from '@/lib/transferdesk/content';
export const revalidate = 86400;
export default function TransferdeskPage() { return <Hub {...loadContent()}/>; }
