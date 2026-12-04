import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = resolve(root, "public");
const logoSrc = resolve(root, "src/assets/logos/logo.webp");

await mkdir(publicDir, { recursive: true });

const icons = [
  { file: "favicon-48.png", size: 48 },
  { file: "favicon-192.png", size: 192 },
  { file: "apple-touch-icon.png", size: 180 },
];

for (const icon of icons) {
  await sharp(logoSrc)
    .resize(icon.size, icon.size, { fit: "cover" })
    .png()
    .toFile(resolve(publicDir, icon.file));
  console.log(`Wrote ${resolve(publicDir, icon.file)}`);
}

// Stable public URL for the Organization structured data.
await copyFile(logoSrc, resolve(publicDir, "logo.webp"));
console.log(`Wrote ${resolve(publicDir, "logo.webp")}`);
