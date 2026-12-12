// Verifies the built site. `--release` additionally fails on any unconfigured value.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../config.js';
import { SCRIPT_PAGES } from './build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, CONFIG.site.outDir);
const release = process.argv.includes('--release');
const errors = [];

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

if (!existsSync(dist)) {
  console.error('dist/ is missing: run the build first');
  process.exit(1);
}

const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const rel = (f) => relative(root, f);

for (const f of htmlFiles) {
  const html = readFileSync(f, 'utf8');
  const lower = html.toLowerCase();
  for (const phrase of CONFIG.forbidden.phrases) {
    if (lower.includes(phrase.toLowerCase())) errors.push(`${rel(f)}: forbidden phrase "${phrase}"`);
  }
  for (const pat of CONFIG.forbidden.oldSitePatterns) {
    if (html.includes(pat)) errors.push(`${rel(f)}: link pattern to old site "${pat}"`);
  }
  // Script is allowed only on pages listed in SCRIPT_PAGES, and only as the one exact same-origin tag.
  const page = relative(dist, f).split(/[\\/]/)[1];
  const allowed = CONFIG.site.languages.includes(relative(dist, f).split(/[\\/]/)[0]) && SCRIPT_PAGES[page]
    ? `<script src="${SCRIPT_PAGES[page]}" defer></script>` : null;
  const scripts = html.match(/<script[\s\S]*?<\/script>/gi) || [];
  const strayOpen = (html.match(/<script/gi) || []).length !== scripts.length;
  if (strayOpen || scripts.some((tag) => tag !== allowed) || (allowed && scripts.length !== 1)) {
    errors.push(`${rel(f)}: unexpected <script>`);
  }
  if (/\{cfg:/.test(html)) errors.push(`${rel(f)}: unresolved {cfg:} placeholder`);
  if (release && html.includes('data-unset=')) {
    const keys = [...html.matchAll(/data-unset="([^"]+)"/g)].map((m) => m[1]);
    errors.push(`${rel(f)}: not configured: ${[...new Set(keys)].join(', ')}`);
  }
  // Every internal link must resolve to a built page.
  for (const m of html.matchAll(/href="(\/[^"#]*)"/g)) {
    const target = m[1];
    const file = target.endsWith('/') ? join(dist, target, 'index.html') : join(dist, target);
    if (!existsSync(file)) errors.push(`${rel(f)}: broken internal link ${target}`);
  }
}

// Source scan: browser storage APIs must not appear in site code or content.
const sourceFiles = [
  ...walk(join(root, 'src')).filter((f) => /\.(css|js|mjs)$/.test(f)),
  ...walk(join(root, 'content')),
  join(root, 'scripts', 'build.mjs'),
];
for (const f of sourceFiles) {
  const s = readFileSync(f, 'utf8');
  if (/localStorage|sessionStorage|indexedDB|document\.cookie/.test(s)) {
    errors.push(`${rel(f)}: browser storage API`);
  }
}

if (release) {
  if (CONFIG.site.origin === null) errors.push('config: site.origin is not configured');
  if (!existsSync(join(dist, 'sitemap.xml'))) errors.push('dist: sitemap.xml missing');
}

if (CONFIG.sources.recommendation === null) console.warn('WARN sources.recommendation not set: hero shows "(link)" without a link');
for (const a of CONFIG.audits) {
  if (a.reportUrl === null) console.warn(`WARN audits.${a.id}.reportUrl not set: page shows "report available (link)" without a link`);
}

if (errors.length) {
  console.error(errors.map((e) => `FAIL ${e}`).join('\n'));
  console.error(`\n${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`OK: ${htmlFiles.length} pages checked${release ? ' (release)' : ''}`);
