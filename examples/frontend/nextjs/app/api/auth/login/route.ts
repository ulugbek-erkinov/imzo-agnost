import { api, clientIp, json } from '@/lib/imzo';

/** Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge. */
export async function POST(request: Request) {
  const result = await api.login(await request.text(), { userIp: clientIp(request) });
  // if (result.status === 200) (await cookies()).set('session', ...);   ← your session here
  return json(result);
}
