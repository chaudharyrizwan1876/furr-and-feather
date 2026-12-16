// The IndexNow key file: search engines fetch it to confirm that pings
// for this site really come from the site (see src/lib/indexnow.js).
import { INDEXNOW_KEY } from '@/lib/indexnow';

export const dynamic = 'force-static';

export function GET() {
  return new Response(INDEXNOW_KEY, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
