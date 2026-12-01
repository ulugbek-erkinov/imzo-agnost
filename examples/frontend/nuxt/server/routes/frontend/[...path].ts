import { defineEventHandler, toWebRequest } from 'h3';
import { imzoProxy, userIp } from '../../utils/imzo';

// Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
export default defineEventHandler((event) => imzoProxy(toWebRequest(event), userIp(event)));
