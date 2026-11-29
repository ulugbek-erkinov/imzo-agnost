export { crc32, crc32Hex } from './crc32.ts';
export {
  type BytesLike,
  equalBytes,
  fromBase64,
  fromHex,
  toBase64,
  toBytes,
  toHex,
  utf8,
} from './encoding.ts';
export { OzDSt1106, ozdst1106 } from './ozdst1106.ts';

import { toHex } from './encoding.ts';
import { ozdst1106 } from './ozdst1106.ts';

/** Hash bytes or a UTF-8 string with OzDSt 1106 and return lowercase hex (64 characters). */
export function ozdst1106Hex(input: Uint8Array | string): string {
  return toHex(ozdst1106(input));
}
