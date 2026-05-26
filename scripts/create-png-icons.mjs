// Creates PNG placeholder icons without external dependencies
// Uses a minimal PNG writer

import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createHash } from "crypto";
import zlib from "zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, "../public/icons");
mkdirSync(iconsDir, { recursive: true });

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  const table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const combined = Buffer.concat([typeBytes, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(combined));
  return Buffer.concat([len, combined, crc]);
}

function createPNG(size, bgColor, fgColor) {
  const [br, bg, bb] = bgColor;
  const [fr, fg, fb] = fgColor;

  // Create raw pixel data (RGBA)
  const raw = Buffer.alloc(size * size * 4);
  const cx = size / 2, cy = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx = x - cx, dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy);
      const rounded = Math.min(size * 0.235, size * 0.235); // corner radius ratio

      // Rounded rect background
      const inRounded = (() => {
        const rx = rounded, ry = rounded;
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if (ax <= cx - rx && ay <= cy) return true;
        if (ay <= cy - ry && ax <= cx) return true;
        const px = ax - (cx - rx), py = ay - (cy - ry);
        return px * px + py * py <= rx * rx;
      })();

      if (!inRounded) {
        raw[idx] = 0; raw[idx+1] = 0; raw[idx+2] = 0; raw[idx+3] = 0;
        continue;
      }

      // Owl body (simple circle in center bottom)
      const bodyR = size * 0.28;
      const bodyCy = cy + size * 0.08;
      const inBody = Math.sqrt(dx*dx + (y-bodyCy)**2) < bodyR;

      // Owl head
      const headR = size * 0.21;
      const headCy = cy - size * 0.12;
      const inHead = Math.sqrt(dx*dx + (y-headCy)**2) < headR;

      // Eyes
      const eyeOffset = size * 0.085;
      const eyeR = size * 0.07;
      const inLeftEye = Math.sqrt((x-(cx-eyeOffset))**2 + (y-headCy)**2) < eyeR;
      const inRightEye = Math.sqrt((x-(cx+eyeOffset))**2 + (y-headCy)**2) < eyeR;

      // Belly
      const bellyR = size * 0.14;
      const bellyCy = bodyCy + size * 0.04;
      const inBelly = Math.sqrt(dx*dx + (y-bellyCy)**2) < bellyR;

      let r2 = br, g2 = bg, b2 = bb;

      if (inBody || inHead) { r2 = 196; g2 = 181; b2 = 160; }
      if (inBelly) { r2 = 232; g2 = 223; b2 = 208; }
      if (inLeftEye || inRightEye) { r2 = fr; g2 = fg; b2 = fb; }

      raw[idx] = r2; raw[idx+1] = g2; raw[idx+2] = b2; raw[idx+3] = 255;
    }
  }

  // Add filter byte (0 = None) before each row
  const filtered = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    filtered[y * (size * 4 + 1)] = 0;
    raw.copy(filtered, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const compressed = zlib.deflateSync(filtered, { level: 6 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB... actually we need 6 for RGBA
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);

  return png;
}

const bg = [250, 247, 242]; // cream
const fg = [107, 79, 58];   // brown

writeFileSync(join(iconsDir, "icon-192.png"), createPNG(192, bg, fg));
writeFileSync(join(iconsDir, "icon-512.png"), createPNG(512, bg, fg));
writeFileSync(join(iconsDir, "apple-touch-icon.png"), createPNG(180, bg, fg));

console.log("PNG icons created in public/icons/");
