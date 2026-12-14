// Writes public/textures/grain.png: the photocopy grain from DESIGN.md
// (Elevation & Depth, Texture). A 256px tile of sparse toner specks in ink
// (#111111) on transparent, 2 bits per pixel so it stays well under 20 KB.
// The page shows it at spacing.texture.grain opacity (14%), so the specks
// themselves are fairly solid here.
//
// Deterministic (seeded), so rerunning gives the same file:
//   node scripts/make-grain.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const SIZE = 256;
const OUT = new URL("../public/textures/grain.png", import.meta.url);

// Palette: 0 = clear, then three strengths of ink.
const PALETTE = [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11];
const ALPHA = [0, 90, 170, 255];

// mulberry32: small seeded PRNG.
let seed = 0x9e3779b9;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// One palette index per pixel: about 22% of pixels carry a speck.
const pixels = new Uint8Array(SIZE * SIZE);
for (let i = 0; i < pixels.length; i++) {
  const r = rand();
  pixels[i] = r < 0.78 ? 0 : r < 0.9 ? 1 : r < 0.97 ? 2 : 3;
}

// Pack 4 pixels per byte, each row led by filter byte 0.
const rowBytes = SIZE / 4;
const raw = Buffer.alloc((rowBytes + 1) * SIZE);
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    raw[y * (rowBytes + 1) + 1 + (x >> 2)] |= pixels[y * SIZE + x] << (6 - 2 * (x & 3));
  }
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 2; // bit depth
ihdr[9] = 3; // indexed colour

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("PLTE", Buffer.from(PALETTE)),
  chunk("tRNS", Buffer.from(ALPHA)),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
writeFileSync(OUT, png);
console.log(`Wrote public/textures/grain.png (${png.length} bytes)`);
