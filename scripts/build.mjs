// Static site generator. Reads config.js and content/<lang>.js, writes dist/.
// Unset config values render a visible marker; nothing is silently substituted.

import { mkdirSync, rmSync, writeFileSync, copyFileSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, CONFIG.site.outDir);
const MARKER = 'NOT CONFIGURED';

const PAGES = ['home', 'situation', 'how', 'ulr', 'contact'];
// Links name index.html explicitly: S3 REST origins behind CloudFront do not resolve directory indexes.
const withIndex = (u) => (u.startsWith('/') && u.endsWith('/') && u !== '/' ? `${u}index.html` : u);
const pagePath = (lang, page) => withIndex(page === 'home' ? `/${lang}/` : `/${lang}/${page}/`);

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function lookup(path) {
  let cur = CONFIG;
  for (const key of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(key in cur)) {
      throw new Error(`Unknown config path referenced in content: ${path}`);
    }
    cur = cur[key];
  }
  return cur;
}

function unsetMarker(path) {
  return `<mark class="unset" data-unset="${esc(path)}">[${MARKER}: ${esc(path)}]</mark>`;
}

// Escapes text and resolves {cfg:path} placeholders.
function text(s) {
  const parts = String(s).split(/(\{cfg:[A-Za-z0-9_.]+\})/);
  return parts
    .map((part) => {
      const m = part.match(/^\{cfg:([A-Za-z0-9_.]+)\}$/);
      if (!m) return esc(part);
      const v = lookup(m[1]);
      if (v === null) return unsetMarker(m[1]);
      return typeof v === 'number' ? esc(v.toLocaleString('en-US')) : esc(v);
    })
    .join('');
}

// Resolves an href: either "cfg:path", "mailto:cfg:path" or a site-relative path.
function href(h) {
  const m = String(h).match(/^(mailto:)?cfg:([A-Za-z0-9_.]+)$/);
  if (!m) return { url: withIndex(h), unset: null };
  const v = lookup(m[2]);
  if (v === null) return { url: '#', unset: m[2] };
  return { url: `${m[1] || ''}${v}`, unset: null };
}

function renderBlock(b, c) {
  switch (b.t) {
    case 'p':
      return `<p>${text(b.v)}</p>`;
    case 'ul':
      return `<ul>${b.v.map((i) => `<li>${text(i)}</li>`).join('')}</ul>`;
    case 'note':
      return `<aside class="note">${text(b.v)}</aside>`;
    case 'table': {
      const head = b.head.map((h) => `<th>${text(h)}</th>`).join('');
      const rows = b.rows
        .map((r) => `<tr>${r.map((cell) => `<td>${text(cell)}</td>`).join('')}</tr>`)
        .join('');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    case 'cta': {
      const { url, unset } = href(b.href);
      if (unset) return `<p>${unsetMarker(unset)}</p>`;
      return `<p><a class="btn" href="${esc(url)}">${text(b.v)}</a></p>`;
    }
    case 'audits':
      return `<ul class="audits">${CONFIG.audits
        .map((a) => {
          const link = a.reportUrl
            ? `<a href="${esc(a.reportUrl)}" rel="noopener">${esc(c.ui.report)}</a>`
            : `${esc(c.ui.reportExists)} ${esc(c.ui.linkPending)}`;
          const commit = a.commit ? ` · ${esc(c.ui.commit)}: <code>${esc(a.commit)}</code>` : '';
          return `<li><strong>${esc(a.name)}</strong> — ${link}${commit}</li>`;
        })
        .join('')}</ul>`;
    default:
      throw new Error(`Unknown block type: ${b.t}`);
  }
}

function renderSection(s, c) {
  const id = s.id ? ` id="${esc(s.id)}"` : '';
  const cls = s.cls ? ` class="${esc(s.cls)}"` : '';
  return `<section${id}${cls}><div class="wrap"><h2>${text(s.h)}</h2>${s.blocks
    .map((b) => renderBlock(b, c))
    .join('\n')}</div></section>`;
}

function layout(c, lang, page) {
  const p = c.pages[page];
  const nav = PAGES.filter((k) => k !== 'home')
    .map((k) => {
      const cur = k === page ? ' aria-current="page"' : '';
      return `<a href="${pagePath(lang, k)}"${cur}>${esc(c.nav[k])}</a>`;
    })
    .join('');
  const alt = CONFIG.site.languages
    .filter((l) => l !== lang)
    .map((l) => `<a href="${pagePath(l, page)}" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`)
    .join('');
  const hreflangs = CONFIG.site.languages
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${pagePath(l, page)}">`)
    .join('');
  const hero = p.hero
    ? `<header class="hero"><div class="wrap"><h1>${text(p.hero.h)}</h1><p class="lead">${text(
        p.hero.p
      )}</p>${(p.hero.blocks || []).map((b) => renderBlock(b, c)).join('')}</div></header>`
    : `<header class="hero hero-sub"><div class="wrap"><h1>${text(p.title)}</h1></div></header>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} — ${esc(CONFIG.site.name)}</title>
<meta name="description" content="${esc(p.desc)}">
${hreflangs}
<link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
<div class="topbar"><div class="wrap bar">
<a class="brand" href="${pagePath(lang, 'home')}">${esc(CONFIG.site.name)}</a>
<nav>${nav}<span class="lang">${alt}</span></nav>
</div></div>
<main>
${hero}
${p.sections.map((s) => renderSection(s, c)).join('\n')}
</main>
<footer><div class="wrap"><p>${text(c.footer)}</p></div></footer>
</body>
</html>
`;
}

function chooser(contents) {
  const links = CONFIG.site.languages
    .map((l) => `<a class="btn" href="${withIndex(`/${l}/`)}" hreflang="${l}" lang="${l}">${esc(contents[l].langName)}</a>`)
    .join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(CONFIG.site.name)}</title>
<link rel="stylesheet" href="/assets/styles.css">
</head>
<body class="chooser">
<main><div class="wrap"><h1>${esc(CONFIG.site.name)}</h1><p class="choices">${links}</p></div></main>
</body>
</html>
`;
}

function write(rel, data) {
  const file = join(out, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}

async function main() {
  rmSync(out, { recursive: true, force: true });
  const contents = {};
  for (const lang of CONFIG.site.languages) {
    contents[lang] = (await import(`../content/${lang}.js`)).default;
    for (const page of PAGES) {
      if (!contents[lang].pages[page]) throw new Error(`Missing page "${page}" in content/${lang}.js`);
    }
  }
  for (const lang of CONFIG.site.languages) {
    for (const page of PAGES) {
      write(join(lang, page === 'home' ? '' : page, 'index.html'), layout(contents[lang], lang, page));
    }
  }
  write('index.html', chooser(contents));
  mkdirSync(join(out, 'assets'), { recursive: true });
  copyFileSync(join(root, 'src', 'styles.css'), join(out, 'assets', 'styles.css'));
  cpSync(join(root, 'src', 'fonts'), join(out, 'assets', 'fonts'), { recursive: true });
  write('robots.txt', 'User-agent: *\nAllow: /\n');
  if (CONFIG.site.origin !== null) {
    const urls = ['/', ...CONFIG.site.languages.flatMap((l) => PAGES.map((p) => pagePath(l, p)))];
    write(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `<url><loc>${esc(CONFIG.site.origin + u)}</loc></url>`)
        .join('\n')}\n</urlset>\n`
    );
  }
  console.log(`Built ${CONFIG.site.languages.length * PAGES.length + 1} pages into ${CONFIG.site.outDir}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
