// node scripts/resize-icons.mjs
import sharp from "sharp";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = join(__dirname, "../public/icons/app-icon.png");
const out = join(__dirname, "../public/icons");

await sharp(src).resize(192, 192).png().toFile(join(out, "icon-192.png"));
await sharp(src).resize(512, 512).png().toFile(join(out, "icon-512.png"));
await sharp(src).resize(180, 180).png().toFile(join(out, "apple-touch-icon.png"));

console.log("Icons generated: icon-192.png, icon-512.png, apple-touch-icon.png");
