#!/usr/bin/env node
/**
 * Fetch the web fonts and self-host them.
 *
 * ## Why
 *
 * The Google Fonts stylesheet was the last third-party request on the critical path, and
 * Lighthouse measured it at 1,515ms on a throttled connection — longer than every asset this
 * site serves combined. The page could not paint until it arrived, which is why the Largest
 * Contentful Paint sat at 6.9 seconds on a server that answers in under a millisecond.
 *
 * Fetching the font files at build time and serving them from this origin fixes three things
 * at once:
 *
 * 1. **The paint.** The font is a static file next to the CSS, served with a long
 *    `immutable` lifetime. No third-party round trip sits between the reader and the text.
 * 2. **The privacy claim.** The privacy page says "no third-party script loads on page
 *    view". A font request to `fonts.googleapis.com` is a third-party request that reveals the
 *    reader's IP, their browser and the page they are on, to a company the site has no
 *    relationship with. Self-hosting makes the claim literally true.
 * 3. **The CSP.** `style-src` and `font-src` no longer need `fonts.googleapis.com` and
 *    `fonts.gstatic.com`, so the policy is narrower than it has to be.
 *
 * ## The licence
 *
 * Inter and JetBrains Mono are both released under the SIL Open Font License, which permits
 * redistribution provided the licence travels with the files. Both licence texts are fetched
 * and written alongside the fonts, and `public/fonts/LICENSES.md` records where each came
 * from.
 *
 * ## The files are committed, not fetched at build time
 *
 * `npm run build` must work on a machine with no network, and it must produce the same
 * bytes every time. So the font files and the generated stylesheet are committed to the
 * repository, and this script is how they are *refreshed* — not how they are produced.
 *
 * Run:  node scripts/fetch-web-fonts.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'public', 'fonts');

/**
 * The families, the weights, and the file name each becomes.
 *
 * The weights are the ones the stylesheets actually use. Fetching the extra ones would
 * mean shipping bytes nothing renders.
 */
const FAMILIES = [
  {
    family: 'Inter',
    slug: 'inter',
    /** The Google Fonts CSS API, with a modern browser user agent so it returns woff2. */
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    licence: 'https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt'
  },
  {
    family: 'JetBrains Mono',
    slug: 'jetbrains-mono',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
    licence:
      'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt'
  }
];

/** A browser that asks for woff2, so the API returns woff2 rather than ttf. */
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

await mkdir(OUT, { recursive: true });

const faces = [];
const licences = [];

for (const { family, slug, cssUrl, licence } of FAMILIES) {
  const cssResponse = await fetch(cssUrl, { headers: { 'user-agent': UA } });
  if (!cssResponse.ok) {
    throw new Error(`could not fetch the CSS for ${family}: HTTP ${cssResponse.status}`);
  }
  const css = await cssResponse.text();

  // The API returns one @font-face block per weight, each pointing at a file. The files are
  // named after the weight and the subset, so they can be written out with the same names.
  const blocks = css.split('@font-face').slice(1);
  if (blocks.length === 0) {
    throw new Error(`the CSS for ${family} contained no @font-face blocks`);
  }

  for (const block of blocks) {
    const weight = block.match(/font-weight:\s*(\d+)/)?.[1];
    const url = block.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!weight || !url) continue;

    // Only the **latin** subset is kept.
    //
    // The file URLs Google serves are opaque hashes, so the subset has to be identified
    // from the `unicode-range` the CSS declares. The latin range is the one that starts at
    // U+0000; every other subset starts above it. Matching on the exact range string would
    // be more precise, but it would also break the day Google reorders the blocks, and a
    // font that silently stops loading is worse than one that loads a superset.
    const isLatinSubset = !range || /U\+0000/.test(range);
    if (!isLatinSubset) continue;

    const fileName = `${slug}-${weight}.woff2`;
    const fontResponse = await fetch(url, { headers: { 'user-agent': UA } });
    if (!fontResponse.ok) {
      throw new Error(`could not fetch ${fileName}: HTTP ${fontResponse.status}`);
    }
    const bytes = Buffer.from(await fontResponse.arrayBuffer());
    await writeFile(join(OUT, fileName), bytes);

    faces.push(
      `@font-face {\n` +
        `  font-family: '${family}';\n` +
        `  font-style: normal;\n` +
        `  font-weight: ${weight};\n` +
        `  font-display: swap;\n` +
        `  src: url('/fonts/${fileName}') format('woff2');\n` +
        (range ? `  unicode-range: ${range};\n` : '') +
        `}`
    );

    console.log(`✓ ${fileName} — ${(bytes.length / 1024).toFixed(1)} kB`);
  }

  // The licence travels with the files, as the OFL requires.
  const licenceResponse = await fetch(licence, { headers: { 'user-agent': UA } });
  if (licenceResponse.ok) {
    const text = await licenceResponse.text();
    await writeFile(join(OUT, `${slug}-OFL.txt`), text, 'utf8');
    licences.push(`- **${family}** — SIL Open Font License 1.1. Full text: \`public/fonts/${slug}-OFL.txt\`.`);
    console.log(`✓ ${slug}-OFL.txt`);
  } else {
    console.warn(`! could not fetch the licence for ${family} — write it by hand before publishing`);
  }
}

// The stylesheet the site loads. It is written into `src/styles/` so it is bundled into
// the page's own stylesheet — a separate font stylesheet would be a second render-blocking
// request, and the font files it references could not start downloading until it arrived.
await writeFile(
  join(ROOT, 'src', 'styles', 'fonts.css'),
  `/* Generated by scripts/fetch-web-fonts.mjs — do not edit by hand.\n` +
    `   The web fonts are self-hosted so the page does not wait on a third party to paint, and\n` +
    `   so the privacy page's "no third-party request" claim is literally true. */\n\n` +
    `${faces.join('\n\n')}\n`,
  'utf8'
);
console.log('✓ src/styles/fonts.css');

await writeFile(
  join(ROOT, 'public', 'fonts', 'LICENSES.md'),
  `# Font licences\n\n` +
    `The web fonts in this directory are self-hosted. Both are licensed under the SIL Open\n` +
    `Font License 1.1, which permits redistribution provided the licence travels with the\n` +
    `files. Both licence texts are in this directory.\n\n` +
    `${licences.join('\n')}\n\n` +
    `Sources:\n\n` +
    `- Inter — https://github.com/rsms/inter\n` +
    `- JetBrains Mono — https://github.com/JetBrains/JetBrainsMono\n`,
  'utf8'
);
console.log('✓ public/fonts/LICENSES.md');
