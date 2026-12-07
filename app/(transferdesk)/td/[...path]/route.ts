import { transferdeskNotFound } from '@/lib/transferdesk/responses';

// Until the page release, recognized but unimplemented information URLs are 404.
export function GET() { return transferdeskNotFound(); }
