import { transferdeskNotFound } from '@/lib/transferdesk/responses';
import { isPreview } from '@/lib/transferdesk/settings';

export function GET() { return transferdeskNotFound(isPreview()); }
