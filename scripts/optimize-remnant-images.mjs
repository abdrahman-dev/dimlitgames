import { mkdir, readdir } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = resolve(root, "source-assets");
const publicDir = resolve(root, "public");
const outDir = resolve(publicDir, "remnant");

const sourceFiles = (await readdir(sourceDir))
  .filter((file) => extname(file).toLowerCase() === ".png")
  .sort();

if (sourceFiles.length < 3) {
  throw new Error(
    `Expected at least 3 REMNANT screenshots in source-assets/, found ${sourceFiles.length}.`,
  );
}

await mkdir(outDir, { recursive: true });

for (const [index, file] of sourceFiles.entries()) {
  const destination = join(outDir, `remnant-0${index + 1}.webp`);
  await sharp(join(sourceDir, file))
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(destination);
  console.log(`Wrote ${destination}`);
}

// Open Graph image: 1200x630 center crop from the first (poster) screenshot.
await sharp(join(sourceDir, sourceFiles[0]))
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .jpeg({ quality: 86 })
  .toFile(join(outDir, "remnant-og.jpg"));

console.log(`Wrote ${join(outDir, "remnant-og.jpg")}`);
