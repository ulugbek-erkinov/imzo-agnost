import { api, clientIp, json } from '@/lib/imzo';

/** Verify a signed document: timestamp, verify, compare the signed bytes. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return json(await api.verifyDocument(body, { userIp: clientIp(request) }));
}
