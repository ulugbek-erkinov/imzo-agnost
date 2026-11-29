import { api, json } from '@/lib/imzo';

export const dynamic = 'force-dynamic';

export async function GET() {
  return json(await api.health());
}
