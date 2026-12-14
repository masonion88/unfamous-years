// Writes the tiled textures from DESIGN.md (Elevation & Depth, Texture) into
// public/textures/. Each is an indexed PNG of a few KB; the CSS sets their
// opacity from the spacing.texture tokens, so the dots here are solid.
//
//   grain.png          256px of sparse toner specks in ink, for the page.
//   halftone.png       a 6px dot grid in ink, for clippings.
//   halftone-light.png the same grid in paper-light, for the ink prompt band.
//
// Deterministic (seeded), so rerunning gives the same files:
//   node scripts/make-textures.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const INK = [0x11, 0x11, 0x11];
const PAPER_LIGHT = [0xfb, 0xfa, 0xf6];
// Palette index 0 is clear, then three strengths of one color.
const ALPHA = [0, 90, 170, 255];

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

/** A 2-bit indexed PNG: `pixels` holds one palette index (0–3) per pixel. */
function png(size, pixels, rgb) {
  const rowBytes = Math.ceil(size / 4);
  const raw = Buffer.alloc((rowBytes + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      raw[y * (rowBytes + 1) + 1 + (x >> 2)] |= pixels[y * size + x] << (6 - 2 * (x & 3));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 2; // bit depth
  ihdr[9] = 3; // indexed colour
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("PLTE", Buffer.from([...rgb, ...rgb, ...rgb, ...rgb])),
    chunk("tRNS", Buffer.from(ALPHA)),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function write(name, buffer) {
  writeFileSync(new URL(`../public/textures/${name}`, import.meta.url), buffer);
  console.log(`Wrote public/textures/${name} (${buffer.length} bytes)`);
}

// Grain: about 22% of pixels carry a speck. mulberry32 keeps it seeded.
let seed = 0x9e3779b9;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const GRAIN = 256;
const grain = new Uint8Array(GRAIN * GRAIN).map(() => {
  const r = rand();
  return r < 0.78 ? 0 : r < 0.9 ? 1 : r < 0.97 ? 2 : 3;
});
write("grain.png", png(GRAIN, grain, INK));

// Halftone: one dot of radius 1.3px per 6px cell, as in the concept. Edge
// pixels get a lighter palette entry so the dots aren't jagged.
const CELL = 6;
const halftone = new Uint8Array(CELL * CELL).map((_, i) => {
  const dx = (i % CELL) + 0.5 - CELL / 2;
  const dy = Math.floor(i / CELL) + 0.5 - CELL / 2;
  const d = Math.hypot(dx, dy);
  return d <= 0.9 ? 3 : d <= 1.3 ? 2 : d <= 1.7 ? 1 : 0;
});
write("halftone.png", png(CELL, halftone, INK));
write("halftone-light.png", png(CELL, halftone, PAPER_LIGHT));
