/** Byte helpers shared by every ImzoKit package. They use native APIs when the runtime has them. */

const HEX = '0123456789abcdef';

/** Encode bytes as lowercase hex. */
export function toHex(bytes: Uint8Array): string {
  let out = '';
  for (const b of bytes) out += (HEX[b >>> 4] as string) + (HEX[b & 15] as string);
  return out;
}

/** Decode a hex string (either case). Throws on odd length or a non-hex character. */
export function fromHex(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) throw new TypeError('fromHex: odd number of hex characters');
  if (!/^[0-9a-f]*$/i.test(hex)) throw new TypeError('fromHex: invalid hex character');
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16);
  return out;
}

/** Encode a string as UTF-8 bytes. */
export function utf8(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

interface NativeBase64 {
  toBase64?: () => string;
}
interface NativeBase64Ctor {
  fromBase64?: (s: string) => Uint8Array;
}

/** Standard Base64 (with padding), the only alphabet E-IMZO accepts. */
export function toBase64(bytes: Uint8Array): string {
  const native = (bytes as Uint8Array & NativeBase64).toBase64;
  if (typeof native === 'function') return native.call(bytes);
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n =
      ((bytes[i] as number) << 16) | ((bytes[i + 1] as number) << 8) | (bytes[i + 2] as number);
    out +=
      (B64[n >>> 18] as string) +
      (B64[(n >>> 12) & 63] as string) +
      (B64[(n >>> 6) & 63] as string) +
      (B64[n & 63] as string);
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = (bytes[i] as number) << 16;
    out += `${B64[n >>> 18] as string}${B64[(n >>> 12) & 63] as string}==`;
  } else if (rest === 2) {
    const n = ((bytes[i] as number) << 16) | ((bytes[i + 1] as number) << 8);
    out += `${B64[n >>> 18] as string}${B64[(n >>> 12) & 63] as string}${B64[(n >>> 6) & 63] as string}=`;
  }
  return out;
}

const B64_INDEX: Readonly<Record<string, number>> = Object.fromEntries(
  [...B64].map((c, i) => [c, i]),
);

/**
 * Decode standard Base64. Whitespace is ignored. Any other character outside the alphabet throws,
 * which is the same rule E-IMZO-SERVER applies ("unable to decode base64 string").
 */
export function fromBase64(base64: string): Uint8Array {
  const clean = base64.replace(/\s+/g, '');
  const native = (Uint8Array as unknown as NativeBase64Ctor).fromBase64;
  if (typeof native === 'function') return native(clean);
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 === 1) {
    throw new TypeError('fromBase64: invalid characters in Base64 data');
  }
  const body = clean.replace(/=+$/, '');
  const out = new Uint8Array(Math.floor((body.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < body.length; i += 4) {
    const n =
      ((B64_INDEX[body[i] as string] ?? 0) << 18) |
      ((B64_INDEX[body[i + 1] as string] ?? 0) << 12) |
      ((B64_INDEX[body[i + 2] as string] ?? 0) << 6) |
      (B64_INDEX[body[i + 3] as string] ?? 0);
    if (o < out.length) out[o++] = n >>> 16;
    if (o < out.length) out[o++] = (n >>> 8) & 0xff;
    if (o < out.length) out[o++] = n & 0xff;
  }
  return out;
}

/** Anything ImzoKit accepts as "data to sign". Strings are encoded as UTF-8. */
export type BytesLike = Uint8Array | ArrayBuffer | ArrayBufferView | string | Blob;

/** Normalise any {@link BytesLike} into a Uint8Array. */
export async function toBytes(input: BytesLike): Promise<Uint8Array> {
  if (typeof input === 'string') return utf8(input);
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input))
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (typeof Blob !== 'undefined' && input instanceof Blob)
    return new Uint8Array(await input.arrayBuffer());
  throw new TypeError('toBytes: unsupported input type');
}

/** True when both arrays hold the same bytes. */
export function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
