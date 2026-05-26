// Run with: node scripts/generate-icons.mjs
// Requires: npm install sharp (optional, falls back to SVG placeholder)

import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, "../public/icons");

mkdirSync(iconsDir, { recursive: true });

// SVG owl icon at 512x512
const svg512 = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="120" fill="#faf7f2"/>
  <!-- Owl body -->
  <ellipse cx="256" cy="320" rx="128" ry="144" fill="#c4b5a0"/>
  <!-- Owl head -->
  <ellipse cx="256" cy="176" rx="104" ry="96" fill="#c4b5a0"/>
  <!-- Ear tufts -->
  <path d="M176 104 L152 56 L200 96Z" fill="#9b7560"/>
  <path d="M336 104 L360 56 L312 96Z" fill="#9b7560"/>
  <!-- Left eye ring -->
  <circle cx="208" cy="176" r="44" fill="#faf7f2"/>
  <!-- Right eye ring -->
  <circle cx="304" cy="176" r="44" fill="#faf7f2"/>
  <!-- Left eye -->
  <circle cx="208" cy="176" r="28" fill="#6b4f3a"/>
  <!-- Right eye -->
  <circle cx="304" cy="176" r="28" fill="#6b4f3a"/>
  <!-- Eye shines -->
  <circle cx="218" cy="164" r="10" fill="#faf7f2"/>
  <circle cx="314" cy="164" r="10" fill="#faf7f2"/>
  <!-- Beak -->
  <path d="M232 216 L256 248 L280 216 Q256 200 232 216Z" fill="#9b7560"/>
  <!-- Wings -->
  <path d="M128 288 Q80 320 104 400 Q144 352 192 336Z" fill="#b0a090"/>
  <path d="M384 288 Q432 320 408 400 Q368 352 320 336Z" fill="#b0a090"/>
  <!-- Belly -->
  <ellipse cx="256" cy="352" rx="64" ry="80" fill="#e8dfd0"/>
  <!-- Branch -->
  <rect x="112" y="448" width="288" height="32" rx="16" fill="#9b7560"/>
  <!-- Feet -->
  <line x1="208" y1="448" x2="192" y2="496" stroke="#9b7560" stroke-width="12" stroke-linecap="round"/>
  <line x1="256" y1="448" x2="256" y2="496" stroke="#9b7560" stroke-width="12" stroke-linecap="round"/>
  <line x1="304" y1="448" x2="320" y2="496" stroke="#9b7560" stroke-width="12" stroke-linecap="round"/>
</svg>`;

writeFileSync(join(iconsDir, "owl.svg"), svg512);
console.log("Generated SVG icon. To create PNG icons, run: npm install sharp && node scripts/generate-icons.mjs --png");
console.log("Or manually create PNG icons using the SVG at public/icons/owl.svg");
