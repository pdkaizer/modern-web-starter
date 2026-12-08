// =============================================================================
// SITE BUILD — modern-web-starter.com only
//
// This repo is a starter template AND the source of the public demo site.
// The "Made by Design Bytes" note, the footer credit, the GitHub buttons, the
// links to the MCP and the docs, and the site's analytics belong on the public site, not in the template files
// people copy, so they are added here, at deploy time.
//
// What it does:
//   1. Copies the site files (index.html, the icons, pages/, css/, js/, images/) to dist/.
//   2. Only when building the official Netlify site (SITE_NAME is
//      "modern-web-starter"), inserts the snippets in site/snippets/: the
//      analytics script into every page, and the rest into dist/index.html.
//      Anyone else deploying a copy gets the files unchanged.
//
// No dependencies: Node built-ins only.
// Preview locally:  SITE_NAME=modern-web-starter node site/build.mjs && npx serve dist
//
// If you copied this starter, you can delete site/ and netlify.toml.
// =============================================================================

import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const OFFICIAL_SITE = 'modern-web-starter';

rmSync(dist, { recursive: true, force: true });
for (const entry of ['index.html', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'pages', 'css', 'js', 'images']) {
  cpSync(join(root, entry), join(dist, entry), { recursive: true });
}

if (process.env.SITE_NAME !== OFFICIAL_SITE) {
  console.log(`SITE_NAME is not "${OFFICIAL_SITE}": copied files unchanged.`);
  process.exit(0);
}

const snippet = (name) => readFileSync(join(root, 'site/snippets', name), 'utf8').trim();

// Analytics: every page has a placeholder comment where the script goes.
const ANALYTICS_ANCHOR = '<!-- Analytics: paste your analytics script here, on every page. -->';
const pages = ['index.html', ...readdirSync(join(dist, 'pages')).filter((f) => f.endsWith('.html')).map((f) => `pages/${f}`)];
for (const page of pages) {
  const path = join(dist, page);
  const html = readFileSync(path, 'utf8');
  const count = html.split(ANALYTICS_ANCHOR).length - 1;
  if (count !== 1) {
    console.error(`Analytics: expected the placeholder comment once in ${page}, found ${count}.`);
    process.exit(1);
  }
  writeFileSync(path, html.replace(ANALYTICS_ANCHOR, snippet('analytics.html').replace(/\n/g, '\n  ')));
}

// Each insertion finds an exact anchor in index.html. If the anchor is missing
// (the page changed), the build fails instead of silently dropping the note.
const insertions = [
  {
    name: 'hero MCP link',
    anchor: '<a href="pages/landing.html" class="btn btn--primary btn--lg">Explore layouts</a>\n        </div>',
    replace: (anchor) => `${anchor}\n        ${snippet('mcp-hero.html')}`,
  },
  {
    name: 'hero GitHub button',
    anchor: '<a href="pages/landing.html" class="btn btn--primary btn--lg">Explore layouts</a>',
    replace: (anchor) => `${anchor}\n          ${snippet('github-hero.html')}`,
  },
  {
    name: '"Ready to start building?" GitHub button',
    anchor: '<a href="pages/article.html" class="btn btn--secondary btn--lg">Read the docs</a>',
    replace: (anchor) => `${snippet('github-cta.html')}\n          ${anchor}`,
  },
  {
    name: 'end of the "Ready to start building?" section',
    anchor: '<a href="pages/article.html" class="btn btn--secondary btn--lg">Read the docs</a>\n        </div>',
    replace: (anchor) => `${anchor}\n        ${snippet('cta-note.html')}`,
  },
  {
    // After the note above, so the MCP block sits between the buttons and the note.
    name: '"Ready to start building?" MCP block',
    anchor: '<a href="pages/article.html" class="btn btn--secondary btn--lg">Read the docs</a>\n        </div>',
    replace: (anchor) => `${anchor}\n        ${snippet('mcp-cta.html')}`,
  },
  {
    // Last of the three that use this button as their anchor. On the public
    // site, "Read the docs" goes to the docs site, not the demo article.
    name: '"Read the docs" button',
    anchor: '<a href="pages/article.html" class="btn btn--secondary btn--lg">Read the docs</a>',
    replace: () => '<a href="https://docs.modern-web-starter.com" class="btn btn--secondary btn--lg">Read the docs</a>',
  },
  {
    name: 'footer MCP link',
    anchor: '<a href="pages/components.html" class="site-footer__link">Components</a>',
    replace: (anchor) => `${anchor}\n          ${snippet('mcp-footer.html')}`,
  },
  {
    name: 'footer credit',
    anchor: '&copy; 2026 Modern Web Starter.',
    replace: () => snippet('footer-note.html'),
  },
];

const indexPath = join(dist, 'index.html');
let html = readFileSync(indexPath, 'utf8');

for (const { name, anchor, replace } of insertions) {
  const count = html.split(anchor).length - 1;
  if (count !== 1) {
    console.error(`Site insertion (${name}): expected the anchor once in index.html, found ${count}.`);
    console.error(`Anchor: ${anchor}`);
    process.exit(1);
  }
  html = html.replace(anchor, replace(anchor));
}

writeFileSync(indexPath, html);
console.log('Added the official-site notes and links to dist/index.html.');
