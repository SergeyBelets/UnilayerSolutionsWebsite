// Static site generator. Reads config.js and content/<lang>.js, writes dist/.
// Unset config values render a visible marker; nothing is silently substituted.

import { mkdirSync, rmSync, writeFileSync, copyFileSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, CONFIG.site.outDir);
const MARKER = 'NOT CONFIGURED';

const PAGES = ['home', 'situation', 'how', 'ulr', 'staking', 'contact'];
// Pages that may load client-side script; scripts/check.mjs allows <script> only there.
export const SCRIPT_PAGES = { staking: '/assets/staking.js' };
// Links name index.html explicitly: S3 REST origins behind CloudFront do not resolve directory indexes.
const withIndex = (u) => (u.startsWith('/') && u.endsWith('/') && u !== '/' ? `${u}index.html` : u);
const homePath = (lang) => (lang === CONFIG.site.defaultLanguage ? '/index.html' : `/index-${lang}.html`);
const pagePath = (lang, page) => (page === 'home' ? homePath(lang) : withIndex(`/${lang}/${page}/`));

const GLOBE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19M4 7h16M4 17h16"/></svg>';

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
  const parts = String(s).split(/(\{cfg:[A-Za-z0-9_.]+\}|\{ref:[A-Za-z0-9_.]+\|[^|}]*\|[^|}]*\})/);
  return parts
    .map((part) => {
      const r = part.match(/^\{ref:([A-Za-z0-9_.]+)\|([^|}]*)\|([^|}]*)\}$/);
      if (r) {
        // Inline link: unset value renders the label plus the pending note, never a dead link.
        const v = lookup(r[1]);
        return v === null ? `${esc(r[2])} ${esc(r[3])}` : `<a href="${esc(v)}" rel="noopener">${esc(r[2])}</a>`;
      }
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


// ---- SVG diagrams -------------------------------------------------------
const NET_COLORS = { btc: '#f0a830', eth: '#7c8cff', sig: '#2ecc71', user: '#e8e6e3' };
const DG = { w: 1000, margin: 20, gap: 30, boxH: 104, rowTitleH: 30, rowGap: 36, legendH: 44 };

// Plain-text {cfg:path} resolution for SVG labels; an unset value is a hard error.
function plainCfg(str) {
  return str.replace(/\{cfg:([A-Za-z0-9_.]+)\}/g, (_, path) => {
    const v = lookup(path);
    if (v === null) throw new Error(`Diagram label references unset config value: ${path}`);
    return typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
  });
}

function renderDiagram(c, id, standalone = false) {
  const d = c.diagrams[id];
  if (!d) throw new Error(`Unknown diagram: ${id}`);
  let y = 12;
  const parts = [];
  for (const row of d.rows) {
    const n = row.steps.length;
    const bw = (DG.w - 2 * DG.margin - (n - 1) * DG.gap) / n;
    parts.push(`<text x="${DG.margin}" y="${y + 18}" class="dg-row">${esc(row.title)}</text>`);
    const top = y + DG.rowTitleH;
    row.steps.forEach((st, i) => {
      if (!NET_COLORS[st.net]) throw new Error(`Unknown diagram network: ${st.net}`);
      const x = DG.margin + i * (bw + DG.gap);
      const lines = plainCfg(st.t).split('\n');
      const startY = top + DG.boxH / 2 - ((lines.length - 1) * 9) + 4;
      parts.push(`<rect x="${x}" y="${top}" width="${bw}" height="${DG.boxH}" rx="3" class="dg-box" stroke="${NET_COLORS[st.net]}"/>`);
      parts.push(`<text x="${x + 10}" y="${top + 16}" class="dg-num" fill="${NET_COLORS[st.net]}">${i + 1}</text>`);
      lines.forEach((ln, k) => parts.push(`<text x="${x + bw / 2}" y="${startY + k * 18}" text-anchor="middle" class="dg-txt">${esc(ln)}</text>`));
      if (i < n - 1) {
        const ax = x + bw + 4;
        parts.push(`<path d="M${ax} ${top + DG.boxH / 2} H${ax + DG.gap - 12}" class="dg-arrow"/><path d="M${ax + DG.gap - 16} ${top + DG.boxH / 2 - 5} l8 5 l-8 5" class="dg-arrow" fill="none"/>`);
      }
    });
    y = top + DG.boxH + DG.rowGap;
  }
  let lx = DG.margin;
  for (const net of ['btc', 'eth', 'sig', 'user']) {
    const label = c.diagrams.legend[net];
    parts.push(`<rect x="${lx}" y="${y}" width="14" height="14" rx="2" fill="none" stroke="${NET_COLORS[net]}" stroke-width="2"/><text x="${lx + 22}" y="${y + 12}" class="dg-leg">${esc(label)}</text>`);
    lx += 40 + label.length * 7.2;
  }
  const h = y + DG.legendH - 14;
  const style = `<style>.dg-box{fill:#1a1a20;stroke-width:1.6}.dg-txt{fill:#e8e6e3;font:400 13px Inter,system-ui,sans-serif}.dg-row{fill:#fff;font:700 17px 'Playfair Display',Georgia,serif}.dg-num{font:600 11px Inter,system-ui,sans-serif}.dg-leg{fill:#8a8a8e;font:400 12px Inter,system-ui,sans-serif}.dg-arrow{stroke:#8a8a8e;stroke-width:1.6;fill:none}</style>`;
  const ns = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  const bg = standalone ? `<rect width="${DG.w}" height="${h}" fill="#0d0d0f"/>` : '';
  return `<svg${ns} viewBox="0 0 ${DG.w} ${h}" role="img" aria-label="${esc(d.alt)}">${style}<title>${esc(d.alt)}</title>${bg}${parts.join('')}</svg>`;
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
      // Column titles are repeated on every cell (data-label) so narrow screens can stack a row into a labelled card.
      for (const h of b.head) {
        if (/\{(cfg|ref):/.test(h)) throw new Error(`Table column titles must be plain text: ${h}`);
      }
      for (const r of b.rows) {
        if (r.length !== b.head.length) throw new Error(`Table row has ${r.length} cells, header has ${b.head.length}`);
      }
      const rows = b.rows
        .map(
          (r) =>
            `<tr>${r.map((cell, i) => `<td data-label="${esc(b.head[i])}">${text(cell)}</td>`).join('')}</tr>`
        )
        .join('');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    case 'cta': {
      const { url, unset } = href(b.href);
      if (unset) return `<p>${unsetMarker(unset)}</p>`;
      return `<p><a class="btn" href="${esc(url)}">${text(b.v)}</a></p>`;
    }
    case 'email': {
      const v = CONFIG.contact.email;
      if (v === null) return `<p>${unsetMarker('contact.email')}</p>`;
      return `<p class="email"><a href="mailto:${esc(v)}">${esc(v)}</a></p>`;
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
    case 'staking': {
      // Wallet widget. Values come from config.js; an invalid address stops the build instead of shipping a broken page.
      const ADDR = /^0x[0-9a-fA-F]{40}$/;
      for (const path of ['ulr.contractAddress', 'staking.stakingContract']) {
        if (!ADDR.test(String(lookup(path)))) throw new Error(`Staking widget needs a valid address in ${path}`);
      }
      for (const path of ['ulr.network', 'staking.chainIdHex', 'staking.explorerUrl', 'staking.walletDownloadUrl']) {
        if (lookup(path) === null) throw new Error(`Staking widget needs ${path}`);
      }
      const u = c.staking;
      const cfg = {
        ulrToken: CONFIG.ulr.contractAddress,
        stakingContract: CONFIG.staking.stakingContract,
        network: { name: CONFIG.ulr.network, chainIdHex: CONFIG.staking.chainIdHex, explorerUrl: CONFIG.staking.explorerUrl },
        walletDownloadUrl: CONFIG.staking.walletDownloadUrl,
        ui: u.ui,
      };
      const contract = `<a href="${esc(CONFIG.staking.explorerUrl)}/address/${esc(CONFIG.staking.stakingContract)}" rel="noopener"><code>${esc(CONFIG.staking.stakingContract)}</code></a>`;
      return `<p>${esc(u.contractLabel)} ${contract}</p>
<noscript><aside class="note">${esc(u.noscript)}</aside></noscript>
<div class="staking" id="staking" data-config="${esc(JSON.stringify(cfg))}" hidden>
<div id="st-connect"><p>${esc(u.connectText)}</p><div class="st-wallets" id="st-wallets"></div></div>
<div id="st-main" hidden>
<dl class="st-kv" id="st-balances"></dl>
<div class="st-dir" role="group"><button type="button" data-direction="stake">${esc(u.ui.stake)}</button><button type="button" data-direction="unstake">${esc(u.ui.unstake)}</button></div>
<label for="st-amount">${esc(u.amountLabel)}</label>
<input type="text" id="st-amount" inputmode="decimal" autocomplete="off" placeholder="0">
<p class="st-hint"><span id="st-available"></span> <button type="button" class="st-max" id="st-max">${esc(u.max)}</button></p>
<p class="st-error" id="st-error" role="alert"></p>
<p class="st-hint" id="st-note-stake">${text(u.noteStake)}</p>
<p class="st-hint" id="st-note-unstake" hidden>${text(u.noteUnstake)}</p>
<button type="button" class="btn" id="st-submit" disabled>${esc(u.ui.stake)}</button>
</div>
<p class="st-status" id="st-status" role="status" aria-live="polite"></p>
</div>
<script src="${SCRIPT_PAGES.staking}" defer></script>`;
    }
    case 'diagram':
      return `<figure class="diagram"><div class="diagram-scroll">${renderDiagram(c, b.id)}</div><figcaption>${text(c.diagrams[b.id].caption)}</figcaption></figure>`;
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
  const others = CONFIG.site.languages.filter((l) => l !== lang);
  const alt = `<details class="lang-menu"><summary aria-label="Language">${GLOBE}</summary>${others
    .map((l) => `<a href="${pagePath(l, page)}" hreflang="${l}" lang="${l}">${esc(c.otherLangNames[l])}</a>`)
    .join('')}</details>`;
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
<a class="brand" href="${homePath(lang)}">${esc(CONFIG.site.name)}</a>
<nav><div class="links">${nav}</div>${alt}</nav>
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
    if (!contents[lang].diagrams) throw new Error(`Missing diagrams in content/${lang}.js`);
    for (const page of PAGES) {
      if (!contents[lang].pages[page]) throw new Error(`Missing page "${page}" in content/${lang}.js`);
    }
  }
  const names = Object.fromEntries(CONFIG.site.languages.map((l) => [l, contents[l].langName]));
  for (const lang of CONFIG.site.languages) contents[lang].otherLangNames = names;
  for (const lang of CONFIG.site.languages) {
    for (const page of PAGES) {
      const rel = page === 'home' ? homePath(lang).slice(1) : join(lang, page, 'index.html');
      write(rel, layout(contents[lang], lang, page));
    }
  }
  for (const lang of CONFIG.site.languages) {
    for (const id of Object.keys(contents[lang].diagrams).filter((k) => k !== 'legend')) {
      write(join('assets', 'diagrams', `${id}-${lang}.svg`), renderDiagram(contents[lang], id, true));
    }
  }
  mkdirSync(join(out, 'assets'), { recursive: true });
  copyFileSync(join(root, 'src', 'styles.css'), join(out, 'assets', 'styles.css'));
  copyFileSync(join(root, 'src', 'staking.js'), join(out, 'assets', 'staking.js'));
  cpSync(join(root, 'src', 'fonts'), join(out, 'assets', 'fonts'), { recursive: true });
  write('robots.txt', 'User-agent: *\nAllow: /\n');
  if (CONFIG.site.origin !== null) {
    const urls = CONFIG.site.languages.flatMap((l) => PAGES.map((p) => pagePath(l, p)));
    write(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `<url><loc>${esc(CONFIG.site.origin + u)}</loc></url>`)
        .join('\n')}\n</urlset>\n`
    );
  }
  console.log(`Built ${CONFIG.site.languages.length * PAGES.length} pages into ${CONFIG.site.outDir}/`);
}

// Run only when executed directly, so scripts/check.mjs can import SCRIPT_PAGES without rebuilding.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main().catch((e) => {
  console.error(e);
  process.exit(1);
});
