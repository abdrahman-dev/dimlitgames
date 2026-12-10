import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = resolve(root, "dist");
const sourceFile = resolve(distDir, "index.html");
const dataFile = resolve(root, "src/data/games.ts");
const outputDir = resolve(distDir, "games", "remnant");
const outputFile = resolve(outputDir, "index.html");

const siteUrl = "https://dimlitgames.vercel.app";
const pageUrl = `${siteUrl}/games/remnant`;
const organizationId = `${siteUrl}/#organization`;
const title = "REMNANT — Dimlit Games";
const description =
  "REMNANT is a first-person horror game from Dimlit Games in Alexandria, Egypt. You wake up inside a maze that rebuilds itself. Something is hunting you. Out now for Windows, free on itch.io.";
const imageUrl = `${siteUrl}/remnant/remnant-og.jpg`;
const imageAlt = "REMNANT — game screenshot";

const dataSource = await readFile(dataFile, "utf8");

function readDataConstant(name) {
  const pattern = new RegExp(
    `export\\s+const\\s+${name}\\s*=\\s*"([^"]+)"`,
  );
  const match = dataSource.match(pattern);
  if (!match) {
    throw new Error(`Could not find ${name} in src/data/games.ts`);
  }
  return match[1];
}

const youtubeId = readDataConstant("remnantTrailerYoutubeId");
const trailerUploadDate = readDataConstant("trailerUploadDate");
const gameDescription = readDataConstant("remnantDescription");
const gameItchUrl = readDataConstant("remnantItchUrl");
const launchDevlogUrl = readDataConstant("launchDevlogUrl");

const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: "Dimlit Games",
  url: siteUrl,
  logo: `${siteUrl}/logo.webp`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Alexandria",
    addressCountry: "EG",
  },
  sameAs: [
    "https://github.com/dimlitgames",
    "https://dimlitgames.itch.io",
    "https://tiktok.com/@dimlitgames",
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    organization,
    {
      "@type": "VideoGame",
      "@id": `${pageUrl}#videogame`,
      name: "REMNANT",
      genre: "Horror",
      description: gameDescription,
      image: imageUrl,
      url: pageUrl,
      sameAs: [gameItchUrl],
      gamePlatform: "Windows",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: gameItchUrl,
      },
      publisher: { "@id": organizationId },
      author: { "@id": organizationId },
      trailer: { "@id": `${pageUrl}#trailer` },
    },
    {
      "@type": "VideoObject",
      "@id": `${pageUrl}#trailer`,
      name: "REMNANT — Trailer",
      description:
        "The trailer for REMNANT, a first-person horror game from Dimlit Games.",
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}`,
      uploadDate: trailerUploadDate,
    },
  ],
};

const gameJsonLdBlock = `<!-- json-ld:remnant -->
    <script type="application/ld+json">
${JSON.stringify(gameJsonLd, null, 2)}
    </script>
    <!-- /json-ld:remnant -->`;

const gameNoscript = `<!-- crawlable-fallback -->
    <noscript>
      <div>
        <p><strong>REMNANT</strong> — a first-person horror game from Dimlit Games. Out now for Windows, free on itch.io.</p>
        <p>
          You wake up inside a maze that rebuilds itself. Something is hunting
          you, and your flashlight is already failing.
        </p>
        <p>
          <a href="https://dimlitgames.vercel.app/">Dimlit Games</a>
          &middot;
          <a href="https://dimlitgames.vercel.app/games/remnant">REMNANT game page</a>
          &middot;
          <a href="${gameItchUrl}" rel="noopener noreferrer">Play REMNANT on itch.io</a>
          &middot;
          <a href="${launchDevlogUrl}" rel="noopener noreferrer">REMNANT launch post</a>
          &middot;
          <a href="https://github.com/dimlitgames" rel="noopener noreferrer">GitHub</a>
          &middot;
          <a href="https://dimlitgames.itch.io" rel="noopener noreferrer">itch.io</a>
          &middot;
          <a href="https://tiktok.com/@dimlitgames" rel="noopener noreferrer">TikTok</a>
        </p>
      </div>
    </noscript>
    <!-- /crawlable-fallback -->`;

let html = await readFile(sourceFile, "utf8");

function replaceOnce(pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`Could not find ${label} in dist/index.html`);
  }
  html = html.replace(pattern, replacement);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceBlock(startMarker, endMarker, replacement, label) {
  const pattern = new RegExp(
    `${escapeRegExp(startMarker)}[\\s\\S]*?${escapeRegExp(endMarker)}`,
  );
  replaceOnce(pattern, replacement, label);
}

function setMeta(attribute, key, content) {
  const pattern = new RegExp(
    `<meta\\s+${attribute}="${escapeRegExp(key)}"\\s+content="[^"]*"\\s*/?>`,
  );
  replaceOnce(
    pattern,
    `<meta ${attribute}="${key}" content="${content}" />`,
    `meta ${attribute}="${key}"`,
  );
}

replaceOnce(/<title>[^<]*<\/title>/, `<title>${title}</title>`, "title");
replaceOnce(
  /<link\s+rel="canonical"[^>]*>/,
  `<link rel="canonical" href="${pageUrl}" />`,
  "canonical link",
);

setMeta("name", "description", description);
setMeta("property", "og:title", title);
setMeta("property", "og:description", description);
setMeta("property", "og:url", pageUrl);
setMeta("property", "og:image", imageUrl);
setMeta("property", "og:image:alt", imageAlt);
setMeta("name", "twitter:card", "summary_large_image");
setMeta("name", "twitter:title", title);
setMeta("name", "twitter:description", description);
setMeta("name", "twitter:image", imageUrl);
setMeta("name", "twitter:image:alt", imageAlt);

replaceBlock(
  "<!-- json-ld:homepage -->",
  "<!-- /json-ld:homepage -->",
  gameJsonLdBlock,
  "homepage JSON-LD block",
);

replaceBlock(
  "<!-- crawlable-fallback -->",
  "<!-- /crawlable-fallback -->",
  gameNoscript,
  "crawlable fallback block",
);

await mkdir(outputDir, { recursive: true });
await writeFile(outputFile, html, "utf8");

console.log(`Wrote ${outputFile}`);
