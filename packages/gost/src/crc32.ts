/** CRC-32 (IEEE 802.3, the same table as the official E-IMZO `crc32.js`). */

const TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/** CRC-32 of raw bytes, as an unsigned 32-bit number. */
export function crc32(bytes: Uint8Array): number {
  let crc = -1;
  for (const b of bytes) crc = (crc >>> 8) ^ (TABLE[(crc ^ b) & 0xff] as number);
  return (crc ^ -1) >>> 0;
}

/**
 * CRC-32 of a hex string read as bytes, returned as 8 lowercase hex characters.
 *
 * This is the exact behaviour of `CRC32.calcHex` in the official E-IMZO mobile demo, which the
 * E-IMZO ID-CARD app checks: the deeplink code `siteId + documentId + hash` is parsed two
 * characters at a time. An odd trailing character is read as a single nibble, as in the original.
 */
export function crc32Hex(hex: string): string {
  let crc = -1;
  for (let i = 0; i < hex.length; i += 2) {
    const byte = Number.parseInt(hex.slice(i, i + 2), 16);
    if (Number.isNaN(byte)) throw new TypeError(`crc32Hex: invalid hex at position ${i}`);
    crc = (crc >>> 8) ^ (TABLE[(crc ^ byte) & 0xff] as number);
  }
  return ((crc ^ -1) >>> 0).toString(16).padStart(8, '0');
}
