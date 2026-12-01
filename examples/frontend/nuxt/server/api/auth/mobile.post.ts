import { defineEventHandler, readBody } from 'h3';
import { imzo, reply, userIp } from '../../utils/imzo';

/** Login with the E-IMZO mobile app (ID card): the body is { documentId }. */
export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}));
  return reply(event, await imzo.mobileLogin(body, { userIp: userIp(event) }));
});
