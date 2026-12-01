import { defineEventHandler, readBody } from 'h3';
import { imzo, reply, userIp } from '../../utils/imzo';

/** Verify a signed document: timestamp, verify, compare the signed bytes. */
export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}));
  return reply(event, await imzo.verifyDocument(body, { userIp: userIp(event) }));
});
