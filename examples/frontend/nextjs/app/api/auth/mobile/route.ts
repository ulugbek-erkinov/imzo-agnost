import { api, clientIp, json } from '@/lib/imzo';

/** Login with the E-IMZO mobile app (ID card): the body is { documentId }. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return json(await api.mobileLogin(body, { userIp: clientIp(request) }));
}
