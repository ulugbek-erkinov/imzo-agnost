import { defineEventHandler, readRawBody } from 'h3';
import { imzo, reply, userIp } from '../../utils/imzo';

/** Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge. */
export default defineEventHandler(async (event) => {
  const result = await imzo.login((await readRawBody(event)) ?? '', { userIp: userIp(event) });
  // if (result.status === 200) await setUserSession(event, { user: result.body.user });
  return reply(event, result);
});
