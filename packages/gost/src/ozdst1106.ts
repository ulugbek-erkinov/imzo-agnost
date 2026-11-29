// biome-ignore-all format: hand-aligned cryptographic core, kept close to the reference implementation
/**
 * OzDSt 1106:2009 hash (GOST R 34.11-94 with the CryptoPro "D-A" S-box).
 *
 * Ported from the official E-IMZO `pkcs.js` (eimzoidcard demo) and checked against
 * `OzDSt1106Digest.java` from the official Android sample: both produce identical output for
 * every vector in `spec/vectors/ozdst1106.json`.
 *
 * Performance: the step function works on preallocated Int32Array scratch space, so hashing
 * does not allocate per block. Hashing is synchronous, so one shared scratch area is safe.
 */

const SBOX = [
  [10, 4, 5, 6, 8, 1, 3, 7, 13, 12, 14, 0, 9, 2, 11, 15],
  [5, 15, 4, 0, 2, 13, 11, 9, 1, 7, 6, 3, 12, 14, 10, 8],
  [7, 15, 12, 14, 9, 4, 1, 0, 3, 11, 5, 2, 6, 10, 8, 13],
  [4, 10, 7, 12, 0, 15, 2, 8, 14, 1, 6, 5, 13, 11, 9, 3],
  [7, 6, 4, 11, 9, 12, 2, 10, 1, 8, 0, 14, 15, 13, 3, 5],
  [7, 6, 2, 4, 13, 9, 15, 0, 10, 1, 5, 11, 8, 14, 12, 3],
  [13, 14, 4, 1, 7, 0, 5, 10, 3, 12, 8, 15, 6, 2, 9, 11],
  [1, 3, 10, 9, 5, 11, 4, 15, 8, 6, 7, 14, 13, 0, 2, 12],
] as const;

/** Lookup tables that merge the S-box with GOST 28147's 11-bit left rotation. */
const T0 = new Int32Array(256);
const T1 = new Int32Array(256);
const T2 = new Int32Array(256);
const T3 = new Int32Array(256);
for (let i = 0, a = 0; a < 16; a++) {
  const ax = SBOX[1][a] << 15;
  const bx = SBOX[3][a] << 23;
  const cx = (SBOX[5][a] << 31) | (SBOX[5][a] >>> 1);
  const dx = SBOX[7][a] << 7;
  for (let b = 0; b < 16; b++, i++) {
    T0[i] = ax | (SBOX[0][b] << 11);
    T1[i] = bx | (SBOX[2][b] << 19);
    T2[i] = cx | (SBOX[4][b] << 27);
    T3[i] = dx | (SBOX[6][b] << 3);
  }
}

// Shared scratch space for the step function. It never escapes and hashing is synchronous.
const KEY = new Int32Array(8);
const U = new Int32Array(8);
const V = new Int32Array(8);
const W = new Int32Array(8);
const S = new Int32Array(8);
const BLOCK = new Int32Array(8);
const LENGTH_BLOCK = new Int32Array(8);

/** GOST 28147-89 encryption of h[i], h[i + 1] under KEY; the result goes to S[i], S[i + 1]. */
function encrypt(i: number, h: Int32Array): void {
  const k0 = KEY[0], k1 = KEY[1], k2 = KEY[2], k3 = KEY[3];
  const k4 = KEY[4], k5 = KEY[5], k6 = KEY[6], k7 = KEY[7];
  let r = h[i];
  let l = h[i + 1];
  let t: number;
  for (let round = 0; round < 3; round++) {
    t = k0 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k1 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k2 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k3 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k4 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k5 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k6 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
    t = k7 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  }
  t = k7 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k6 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k5 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k4 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k3 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k2 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k1 + r; l ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  t = k0 + l; r ^= T0[t & 0xff] ^ T1[(t >>> 8) & 0xff] ^ T2[(t >>> 16) & 0xff] ^ T3[(t >>> 24) & 0xff];
  S[i] = l;
  S[i + 1] = r;
}

/** Key generation P(w): byte transposition of the 8 words of W into KEY. */
function keyFromW(): void {
  const w0 = W[0], w1 = W[1], w2 = W[2], w3 = W[3], w4 = W[4], w5 = W[5], w6 = W[6], w7 = W[7];
  KEY[0] = (w0 & 0xff) | ((w2 & 0xff) << 8) | ((w4 & 0xff) << 16) | ((w6 & 0xff) << 24);
  KEY[1] = ((w0 & 0xff00) >>> 8) | (w2 & 0xff00) | ((w4 & 0xff00) << 8) | ((w6 & 0xff00) << 16);
  KEY[2] = ((w0 & 0xff0000) >>> 16) | ((w2 & 0xff0000) >>> 8) | (w4 & 0xff0000) | ((w6 & 0xff0000) << 8);
  KEY[3] = ((w0 & 0xff000000) >>> 24) | ((w2 & 0xff000000) >>> 16) | ((w4 & 0xff000000) >>> 8) | (w6 & 0xff000000);
  KEY[4] = (w1 & 0xff) | ((w3 & 0xff) << 8) | ((w5 & 0xff) << 16) | ((w7 & 0xff) << 24);
  KEY[5] = ((w1 & 0xff00) >>> 8) | (w3 & 0xff00) | ((w5 & 0xff00) << 8) | ((w7 & 0xff00) << 16);
  KEY[6] = ((w1 & 0xff0000) >>> 16) | ((w3 & 0xff0000) >>> 8) | (w5 & 0xff0000) | ((w7 & 0xff0000) << 8);
  KEY[7] = ((w1 & 0xff000000) >>> 24) | ((w3 & 0xff000000) >>> 16) | ((w5 & 0xff000000) >>> 8) | (w7 & 0xff000000);
}

/** The GOST R 34.11-94 step function: h := f(h, block). */
function compress(h: Int32Array, block: Int32Array): void {
  const u = U, v = V, w = W;
  u.set(h);
  v.set(block);
  for (let i = 0; i < 8; i++) w[i] = u[i] ^ v[i];

  // Four keys and four encryptions of h, with the A and C_3 transformations of u and v in between.
  keyFromW();
  encrypt(0, h);
  // w := A(u) ^ A^2(v)
  w[0] = u[2] ^ v[4];
  w[1] = u[3] ^ v[5];
  w[2] = u[4] ^ v[6];
  w[3] = u[5] ^ v[7];
  w[4] = u[6] ^ (v[0] ^= v[2]);
  w[5] = u[7] ^ (v[1] ^= v[3]);
  w[6] = (u[0] ^= u[2]) ^ (v[2] ^= v[4]);
  w[7] = (u[1] ^= u[3]) ^ (v[3] ^= v[5]);

  keyFromW();
  encrypt(2, h);
  // u := A(u) ^ C_3;  w := A^2(u) ^ A^4(v)
  u[2] ^= u[4] ^ 0x000000ff;
  u[3] ^= u[5] ^ 0xff00ffff;
  u[4] ^= 0xff00ff00;
  u[5] ^= 0xff00ff00;
  u[6] ^= 0x00ff00ff;
  u[7] ^= 0x00ff00ff;
  u[0] ^= 0x00ffff00;
  u[1] ^= 0xff0000ff;
  w[0] = u[4] ^ v[0];
  w[2] = u[6] ^ v[2];
  w[4] = u[0] ^ (v[4] ^= v[6]);
  w[6] = u[2] ^ (v[6] ^= v[0]);
  w[1] = u[5] ^ v[1];
  w[3] = u[7] ^ v[3];
  w[5] = u[1] ^ (v[5] ^= v[7]);
  w[7] = u[3] ^ (v[7] ^= v[1]);

  keyFromW();
  encrypt(4, h);
  // w := A(A^2(u) ^ C_3) ^ A^6(v)
  w[0] = u[6] ^ v[4];
  w[1] = u[7] ^ v[5];
  w[2] = u[0] ^ v[6];
  w[3] = u[1] ^ v[7];
  w[4] = u[2] ^ (v[0] ^= v[2]);
  w[5] = u[3] ^ (v[1] ^= v[3]);
  w[6] = (u[4] ^= u[6]) ^ (v[2] ^= v[4]);
  w[7] = (u[5] ^= u[7]) ^ (v[3] ^= v[5]);

  keyFromW();
  encrypt(6, h);

  const s0 = S[0], s1 = S[1], s2 = S[2], s3 = S[3], s4 = S[4], s5 = S[5], s6 = S[6], s7 = S[7];

  // psi^12(S) xor block
  const u0 = block[0] ^ s6;
  const u1 = block[1] ^ s7;
  const u2 = block[2] ^ (s0 << 16) ^ (s0 >>> 16) ^ (s0 & 0xffff) ^ (s1 & 0xffff) ^ (s1 >>> 16) ^ (s2 << 16) ^ s6 ^ (s6 << 16) ^ (s7 & 0xffff0000) ^ (s7 >>> 16);
  const u3 = block[3] ^ (s0 & 0xffff) ^ (s0 << 16) ^ (s1 & 0xffff) ^ (s1 << 16) ^ (s1 >>> 16) ^ (s2 << 16) ^ (s2 >>> 16) ^ (s3 << 16) ^ s6 ^ (s6 << 16) ^ (s6 >>> 16) ^ (s7 & 0xffff) ^ (s7 << 16) ^ (s7 >>> 16);
  const u4 = block[4] ^ (s0 & 0xffff0000) ^ (s0 << 16) ^ (s0 >>> 16) ^ (s1 & 0xffff0000) ^ (s1 >>> 16) ^ (s2 << 16) ^ (s2 >>> 16) ^ (s3 << 16) ^ (s3 >>> 16) ^ (s4 << 16) ^ (s6 << 16) ^ (s6 >>> 16) ^ (s7 & 0xffff) ^ (s7 << 16) ^ (s7 >>> 16);
  const u5 = block[5] ^ (s0 << 16) ^ (s0 >>> 16) ^ (s0 & 0xffff0000) ^ (s1 & 0xffff) ^ s2 ^ (s2 >>> 16) ^ (s3 << 16) ^ (s3 >>> 16) ^ (s4 << 16) ^ (s4 >>> 16) ^ (s5 << 16) ^ (s6 << 16) ^ (s6 >>> 16) ^ (s7 & 0xffff0000) ^ (s7 << 16) ^ (s7 >>> 16);
  const u6 = block[6] ^ s0 ^ (s1 >>> 16) ^ (s2 << 16) ^ s3 ^ (s3 >>> 16) ^ (s4 << 16) ^ (s4 >>> 16) ^ (s5 << 16) ^ (s5 >>> 16) ^ s6 ^ (s6 << 16) ^ (s6 >>> 16) ^ (s7 << 16);
  const u7 = block[7] ^ (s0 & 0xffff0000) ^ (s0 << 16) ^ (s1 & 0xffff) ^ (s1 << 16) ^ (s2 >>> 16) ^ (s3 << 16) ^ s4 ^ (s4 >>> 16) ^ (s5 << 16) ^ (s5 >>> 16) ^ (s6 >>> 16) ^ (s7 & 0xffff) ^ (s7 << 16) ^ (s7 >>> 16);

  // psi(u) xor h
  const v0 = h[0] ^ (u1 << 16) ^ (u0 >>> 16);
  const v1 = h[1] ^ (u2 << 16) ^ (u1 >>> 16);
  const v2 = h[2] ^ (u3 << 16) ^ (u2 >>> 16);
  const v3 = h[3] ^ (u4 << 16) ^ (u3 >>> 16);
  const v4 = h[4] ^ (u5 << 16) ^ (u4 >>> 16);
  const v5 = h[5] ^ (u6 << 16) ^ (u5 >>> 16);
  const v6 = h[6] ^ (u7 << 16) ^ (u6 >>> 16);
  const v7 = h[7] ^ (u0 & 0xffff0000) ^ (u0 << 16) ^ (u1 & 0xffff0000) ^ (u1 << 16) ^ (u6 << 16) ^ (u7 & 0xffff0000) ^ (u7 >>> 16);

  // psi^61(v)
  h[0] = (v0 & 0xffff0000) ^ (v0 << 16) ^ (v0 >>> 16) ^ (v1 >>> 16) ^ (v1 & 0xffff0000) ^ (v2 << 16) ^ (v3 >>> 16) ^ (v4 << 16) ^ (v5 >>> 16) ^ v5 ^ (v6 >>> 16) ^ (v7 << 16) ^ (v7 >>> 16) ^ (v7 & 0xffff);
  h[1] = (v0 << 16) ^ (v0 >>> 16) ^ (v0 & 0xffff0000) ^ (v1 & 0xffff) ^ v2 ^ (v2 >>> 16) ^ (v3 << 16) ^ (v4 >>> 16) ^ (v5 << 16) ^ (v6 << 16) ^ v6 ^ (v7 & 0xffff0000) ^ (v7 >>> 16);
  h[2] = (v0 & 0xffff) ^ (v0 << 16) ^ (v1 << 16) ^ (v1 >>> 16) ^ (v1 & 0xffff0000) ^ (v2 << 16) ^ (v3 >>> 16) ^ v3 ^ (v4 << 16) ^ (v5 >>> 16) ^ v6 ^ (v6 >>> 16) ^ (v7 & 0xffff) ^ (v7 << 16) ^ (v7 >>> 16);
  h[3] = (v0 << 16) ^ (v0 >>> 16) ^ (v0 & 0xffff0000) ^ (v1 & 0xffff0000) ^ (v1 >>> 16) ^ (v2 << 16) ^ (v2 >>> 16) ^ v2 ^ (v3 << 16) ^ (v4 >>> 16) ^ v4 ^ (v5 << 16) ^ (v6 << 16) ^ (v7 & 0xffff) ^ (v7 >>> 16);
  h[4] = (v0 >>> 16) ^ (v1 << 16) ^ v1 ^ (v2 >>> 16) ^ v2 ^ (v3 << 16) ^ (v3 >>> 16) ^ v3 ^ (v4 << 16) ^ (v5 >>> 16) ^ v5 ^ (v6 << 16) ^ (v6 >>> 16) ^ (v7 << 16);
  h[5] = (v0 << 16) ^ (v0 & 0xffff0000) ^ (v1 << 16) ^ (v1 >>> 16) ^ (v1 & 0xffff0000) ^ (v2 << 16) ^ v2 ^ (v3 >>> 16) ^ v3 ^ (v4 << 16) ^ (v4 >>> 16) ^ v4 ^ (v5 << 16) ^ (v6 << 16) ^ (v6 >>> 16) ^ v6 ^ (v7 << 16) ^ (v7 >>> 16) ^ (v7 & 0xffff0000);
  h[6] = v0 ^ v2 ^ (v2 >>> 16) ^ v3 ^ (v3 << 16) ^ v4 ^ (v4 >>> 16) ^ (v5 << 16) ^ (v5 >>> 16) ^ v5 ^ (v6 << 16) ^ (v6 >>> 16) ^ v6 ^ (v7 << 16) ^ v7;
  h[7] = v0 ^ (v0 >>> 16) ^ (v1 << 16) ^ (v1 >>> 16) ^ (v2 << 16) ^ (v3 >>> 16) ^ v3 ^ (v4 << 16) ^ v4 ^ (v5 >>> 16) ^ v5 ^ (v6 << 16) ^ (v6 >>> 16) ^ (v7 << 16) ^ v7;
}

/**
 * Streaming OzDSt 1106 hasher.
 *
 * @example
 * const h = new OzDSt1106();
 * for await (const chunk of file.stream()) h.update(chunk);
 * const digest = h.digest(); // Uint8Array(32)
 */
export class OzDSt1106 {
  readonly #hash = new Int32Array(8);
  readonly #sum = new Int32Array(8);
  readonly #buffer = new Uint8Array(32);
  #length = 0;
  #finished = false;

  /** Feed more bytes. Can be called any number of times before {@link digest}. */
  update(data: Uint8Array): this {
    if (this.#finished) throw new Error('OzDSt1106: update() called after digest()');
    const index = this.#length % 32;
    this.#length += data.length;
    let offset = 0;

    if (index !== 0) {
      const take = Math.min(32 - index, data.length);
      this.#buffer.set(data.subarray(0, take), index);
      if (index + take < 32) return this;
      this.#absorb(this.#buffer, 0);
      offset = take;
    }
    for (; offset + 32 <= data.length; offset += 32) this.#absorb(data, offset);
    if (offset < data.length) this.#buffer.set(data.subarray(offset), 0);
    return this;
  }

  /** Finish and return the 32-byte digest. The hasher cannot be reused afterwards. */
  digest(): Uint8Array {
    if (this.#finished) throw new Error('OzDSt1106: digest() called twice');
    this.#finished = true;
    const index = this.#length % 32;
    if (index > 0) {
      this.#buffer.fill(0, index);
      this.#absorb(this.#buffer, 0);
    }
    // Message length in bits as a 256-bit little-endian number, then the control sum.
    LENGTH_BLOCK.fill(0);
    LENGTH_BLOCK[0] = this.#length * 8;
    LENGTH_BLOCK[1] = Math.floor(this.#length / 0x20000000);
    compress(this.#hash, LENGTH_BLOCK);
    compress(this.#hash, this.#sum);

    const out = new Uint8Array(32);
    const view = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) view.setInt32(4 * i, this.#hash[i], true);
    return out;
  }

  /** Read 32 bytes as eight little-endian words, add them to the 256-bit sum, compress. */
  #absorb(bytes: Uint8Array, offset: number): void {
    const block = BLOCK;
    for (let i = 0, p = offset; i < 8; i++, p += 4) {
      block[i] = bytes[p] | (bytes[p + 1] << 8) | (bytes[p + 2] << 16) | (bytes[p + 3] << 24);
    }
    const sum = this.#sum;
    let carry = 0;
    for (let i = 0; i < 8; i++) {
      const s = sum[i];
      const b = block[i];
      const low = (s & 0x00ffffff) + (b & 0x00ffffff) + carry;
      const high = (s >>> 24) + (b >>> 24) + (low >>> 24);
      sum[i] = (low & 0x00ffffff) | ((high & 0xff) << 24);
      carry = high >>> 8;
    }
    compress(this.#hash, block);
  }
}

/** Hash bytes, or a string encoded as UTF-8. Returns the 32-byte digest. */
export function ozdst1106(input: Uint8Array | string): Uint8Array {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  return new OzDSt1106().update(bytes).digest();
}
