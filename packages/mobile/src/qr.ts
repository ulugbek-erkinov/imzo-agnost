/**
 * Minimal QR Code encoder (ISO/IEC 18004): byte mode, versions 1–40, all four error-correction
 * levels, automatic mask selection. No dependencies. Verified by decoding with jsQR in tests.
 */

export type QrEcc = 'L' | 'M' | 'Q' | 'H';

export interface QrCode {
  /** Modules per side. */
  readonly size: number;
  /** Row-major, 1 = dark. */
  readonly modules: Uint8Array;
  readonly version: number;
}

// Index 0 is unused so the arrays can be read by version number.
const ECC_PER_BLOCK: Record<QrEcc, readonly number[]> = {
  L: [
    -1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30,
    30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  M: [
    -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  Q: [
    -1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30,
    30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  H: [
    -1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
};
const NUM_BLOCKS: Record<QrEcc, readonly number[]> = {
  L: [
    -1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14,
    15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  M: [
    -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23,
    25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    -1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34,
    34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    -1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35,
    37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
};
const FORMAT_ECC_BITS: Record<QrEcc, number> = { L: 1, M: 0, Q: 3, H: 2 };

const rawDataModules = (ver: number): number => {
  let n = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const align = Math.floor(ver / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (ver >= 7) n -= 36;
  }
  return n;
};
const dataCodewords = (ver: number, ecc: QrEcc): number =>
  Math.floor(rawDataModules(ver) / 8) -
  (ECC_PER_BLOCK[ecc][ver] as number) * (NUM_BLOCKS[ecc][ver] as number);

const alignmentPositions = (ver: number): number[] => {
  if (ver === 1) return [];
  const count = Math.floor(ver / 7) + 2;
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (count * 2 - 2)) * 2;
  const out = [6];
  for (let pos = ver * 4 + 10; out.length < count; pos -= step) out.splice(1, 0, pos);
  return out;
};

// GF(256) arithmetic with the QR polynomial x^8 + x^4 + x^3 + x^2 + 1.
const gfMul = (x: number, y: number): number => {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
};
const rsDivisor = (degree: number): Uint8Array => {
  const out = new Uint8Array(degree);
  out[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      out[j] = gfMul(out[j] as number, root) ^ (j + 1 < degree ? (out[j + 1] as number) : 0);
    }
    root = gfMul(root, 2);
  }
  return out;
};
const rsRemainder = (data: Uint8Array, divisor: Uint8Array): Uint8Array => {
  const out = new Uint8Array(divisor.length);
  for (const b of data) {
    const factor = b ^ (out[0] as number);
    out.copyWithin(0, 1);
    out[out.length - 1] = 0;
    for (let i = 0; i < out.length; i++)
      out[i] = (out[i] as number) ^ gfMul(divisor[i] as number, factor);
  }
  return out;
};

/** Data bits -> codewords with padding, split into blocks, ECC added, interleaved. */
function codewords(bytes: Uint8Array, ver: number, ecc: QrEcc): Uint8Array {
  const capacity = dataCodewords(ver, ecc);
  const bits: number[] = [];
  const push = (value: number, length: number): void => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, ver <= 9 ? 8 : 16);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, capacity * 8 - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  const data = new Uint8Array(capacity);
  for (let i = 0; i < bits.length; i += 8) {
    data[i >>> 3] = bits.slice(i, i + 8).reduce((acc, bit) => (acc << 1) | bit, 0);
  }
  for (let i = bits.length >>> 3, pad = 0xec; i < capacity; i++, pad ^= 0xec ^ 0x11) data[i] = pad;

  const numBlocks = NUM_BLOCKS[ecc][ver] as number;
  const eccLen = ECC_PER_BLOCK[ecc][ver] as number;
  const raw = Math.floor(rawDataModules(ver) / 8);
  const numShort = numBlocks - (raw % numBlocks);
  const shortLen = Math.floor(raw / numBlocks);
  const divisor = rsDivisor(eccLen);
  const blocks: { data: Uint8Array; ecc: Uint8Array }[] = [];
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const len = shortLen - eccLen + (i < numShort ? 0 : 1);
    const chunk = data.subarray(k, k + len);
    k += len;
    blocks.push({ data: chunk, ecc: rsRemainder(chunk, divisor) });
  }
  const out = new Uint8Array(raw);
  let o = 0;
  for (let i = 0; i <= shortLen - eccLen; i++) {
    for (const b of blocks) if (i < b.data.length) out[o++] = b.data[i] as number;
  }
  for (let i = 0; i < eccLen; i++) for (const b of blocks) out[o++] = b.ecc[i] as number;
  return out;
}

const MASKS: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

class Matrix {
  readonly modules: Uint8Array;
  readonly isFunction: Uint8Array;
  constructor(readonly size: number) {
    this.modules = new Uint8Array(size * size);
    this.isFunction = new Uint8Array(size * size);
  }
  get(x: number, y: number): number {
    return this.modules[y * this.size + x] as number;
  }
  setFunction(x: number, y: number, dark: boolean): void {
    this.modules[y * this.size + x] = dark ? 1 : 0;
    this.isFunction[y * this.size + x] = 1;
  }
}

function drawFormat(m: Matrix, ecc: QrEcc, mask: number): void {
  const data = (FORMAT_ECC_BITS[ecc] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i: number): boolean => ((bits >>> i) & 1) !== 0;
  const n = m.size;
  for (let i = 0; i <= 5; i++) m.setFunction(8, i, bit(i));
  m.setFunction(8, 7, bit(6));
  m.setFunction(8, 8, bit(7));
  m.setFunction(7, 8, bit(8));
  for (let i = 9; i < 15; i++) m.setFunction(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) m.setFunction(n - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) m.setFunction(8, n - 15 + i, bit(i));
  m.setFunction(8, n - 8, true);
}

function drawFunctionPatterns(m: Matrix, ver: number, ecc: QrEcc): void {
  const n = m.size;
  for (let i = 0; i < n; i++) {
    m.setFunction(6, i, i % 2 === 0);
    m.setFunction(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ] as const) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < n && y >= 0 && y < n) m.setFunction(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const pos = alignmentPositions(ver);
  const last = pos.length - 1;
  pos.forEach((cx, i) => {
    pos.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++)
          m.setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    });
  });
  drawFormat(m, ecc, 0);
  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0;
      const a = n - 11 + (i % 3);
      const b = Math.floor(i / 3);
      m.setFunction(a, b, dark);
      m.setFunction(b, a, dark);
    }
  }
}

function drawData(m: Matrix, data: Uint8Array): void {
  const n = m.size;
  let i = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? n - 1 - vert : vert;
        const idx = y * n + x;
        if (!m.isFunction[idx] && i < data.length * 8) {
          m.modules[idx] = ((data[i >>> 3] as number) >>> (7 - (i & 7))) & 1;
          i++;
        }
      }
    }
  }
}

function applyMask(m: Matrix, mask: number): void {
  const fn = MASKS[mask] as (x: number, y: number) => boolean;
  for (let y = 0; y < m.size; y++) {
    for (let x = 0; x < m.size; x++) {
      const idx = y * m.size + x;
      if (!m.isFunction[idx] && fn(x, y)) m.modules[idx] = (m.modules[idx] as number) ^ 1;
    }
  }
}

/** Standard penalty score (rules 1–4); lower is easier to scan. */
function penalty(m: Matrix): number {
  const n = m.size;
  let score = 0;
  const lines: string[] = [];
  for (let y = 0; y < n; y++) {
    let row = '';
    let col = '';
    for (let x = 0; x < n; x++) {
      row += m.get(x, y);
      col += m.get(y, x);
    }
    lines.push(row, col);
  }
  for (const line of lines) {
    for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
    score +=
      40 *
      ((line.match(/(?=10111010000)/g)?.length ?? 0) +
        (line.match(/(?=00001011101)/g)?.length ?? 0));
  }
  for (let y = 0; y < n - 1; y++) {
    for (let x = 0; x < n - 1; x++) {
      const c = m.get(x, y);
      if (c === m.get(x + 1, y) && c === m.get(x, y + 1) && c === m.get(x + 1, y + 1)) score += 3;
    }
  }
  const dark = m.modules.reduce((a, b) => a + b, 0);
  const total = n * n;
  score += 10 * (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1);
  return score;
}

/** Encode text (UTF-8) or bytes as a QR code. Picks the smallest version that fits. */
export function encodeQr(input: string | Uint8Array, ecc: QrEcc = 'M'): QrCode {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let ver = 1;
  for (; ver <= 40; ver++) {
    if (4 + (ver <= 9 ? 8 : 16) + bytes.length * 8 <= dataCodewords(ver, ecc) * 8) break;
  }
  if (ver > 40) throw new RangeError('encodeQr: data too long for a QR code');

  const m = new Matrix(ver * 4 + 17);
  drawFunctionPatterns(m, ver, ecc);
  drawData(m, codewords(bytes, ver, ecc));

  let best = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(m, mask);
    drawFormat(m, ecc, mask);
    const score = penalty(m);
    if (score < bestScore) {
      best = mask;
      bestScore = score;
    }
    applyMask(m, mask);
  }
  applyMask(m, best);
  drawFormat(m, ecc, best);
  return { size: m.size, modules: m.modules, version: ver };
}

export interface QrSvgOptions {
  /** Quiet zone in modules. Default 4 (the minimum the standard asks for). */
  margin?: number;
  dark?: string;
  light?: string;
  /** Accessible label. */
  title?: string;
}

const escapeXml = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** SVG path data for the dark modules (one run-length segment per horizontal run), offset by `margin`. */
export function qrPath(qr: QrCode, margin = 4): string {
  let d = '';
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; ) {
      if (!qr.modules[y * qr.size + x]) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < qr.size && qr.modules[y * qr.size + x + run]) run++;
      d += `M${x + margin} ${y + margin}h${run}v1h-${run}z`;
      x += run;
    }
  }
  return d;
}

/** Render as a compact SVG string with a single `<path>`. */
export function qrToSvg(qr: QrCode, options: QrSvgOptions = {}): string {
  const margin = options.margin ?? 4;
  const full = qr.size + margin * 2;
  const d = qrPath(qr, margin);
  const title = options.title ? `<title>${escapeXml(options.title)}</title>` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges" role="img">` +
    `${title}<rect width="100%" height="100%" fill="${escapeXml(options.light ?? '#fff')}"/>` +
    `<path d="${d}" fill="${escapeXml(options.dark ?? '#000')}"/></svg>`
  );
}
