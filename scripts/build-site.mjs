// Builds the website in docs/ from site/template.html, the strings in
// site/i18n/*.json and the real library source, so the page never drifts
// from the code.
//
//   node scripts/build-site.mjs
//
// Optional: MONSOON_CSS=/path/to/monsoon.css checks that every class used on
// the page exists in Monsoon.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { escape } from '../src/index.js';
import * as art from '../site/art.mjs';
import * as brand from '../site/brand.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const write = (p, s) => {
  const url = new URL(p, root);
  mkdirSync(new URL('./', url), { recursive: true });
  writeFileSync(url, s);
};

const SITE = 'https://kwy404.github.io/escapecat/';
// Sitemap lastmod: the date of the last commit that touched the site sources.
const LASTMOD = (() => {
  try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', 'site', 'scripts/build-site.mjs'], { cwd: new URL('../', import.meta.url), encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10); } catch { return new Date().toISOString().slice(0, 10); }
})();
const LANGS = ['en', 'pt', 'es', 'ja'];
const LANG_INFO = {
  en: { name: 'English', code: 'EN', hreflang: 'en' },
  pt: { name: 'Portugu\u00eas (Brasil)', code: 'PT', hreflang: 'pt-BR' },
  es: { name: 'Espa\u00f1ol', code: 'ES', hreflang: 'es' },
  ja: { name: '\u65e5\u672c\u8a9e', code: 'JA', hreflang: 'ja' }
};
const urlFor = (lang) => (lang === 'en' ? SITE : `${SITE}${lang}/`);

const template = read('site/template.html');
const strings = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(read(`site/i18n/${l}.json`))]));
const icons = JSON.parse(read('site/icons.json'));
const bench = JSON.parse(read('bench/results.json'));
const size = JSON.parse(read('bench/size.json'));
const pageJs = read('site/page.js');

// ---------------------------------------------------------------- checks
for (const lang of LANGS) {
  const missing = Object.keys(strings.en).filter((k) => !(k in strings[lang]));
  const extra = Object.keys(strings[lang]).filter((k) => !(k in strings.en));
  if (missing.length || extra.length) throw new Error(`${lang}.json: missing ${missing} extra ${extra}`);
  for (const [k, v] of Object.entries(strings[lang])) {
    if (/[\u2013\u2014]/.test(v)) throw new Error(`${lang}.${k} has an en or em dash`);
    if (/\p{Extended_Pictographic}/u.test(v)) throw new Error(`${lang}.${k} has an emoji`);
  }
}

// ---------------------------------------------------------------- library
const lib = read('src/index.js').replace(/^export function/gm, 'function');

// ---------------------------------------------------------------- icons
function icon(name) {
  const svg = icons.icons[name];
  if (!svg) throw new Error(`icon ${name} is not in site/icons.json (run scripts/icons.mjs)`);
  return svg.replace('aria-hidden="true"', 'aria-hidden="true" focusable="false"');
}

// ---------------------------------------------------------------- highlighter
const KEYWORDS = new Set(['import', 'from', 'export', 'const', 'let', 'function', 'return', 'new', 'require', 'declare', 'string', 'boolean']);
function highlight(code) {
  const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const re = /(\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|([{}()[\];,.=<>+*:|?!&-]+)/g;
  let out = '';
  let last = 0;
  for (const m of code.matchAll(re)) {
    out += html(code.slice(last, m.index));
    last = m.index + m[0].length;
    const t = html(m[0]);
    if (m[1]) out += `<span class="t-c">${t}</span>`;
    else if (m[2]) out += `<span class="t-s">${t}</span>`;
    else if (m[3]) out += `<span class="t-n">${t}</span>`;
    else if (m[4]) out += KEYWORDS.has(m[4]) ? `<span class="t-k">${t}</span>` : `<span class="t-f">${t}</span>`;
    else if (m[5]) out += KEYWORDS.has(m[5]) ? `<span class="t-k">${t}</span>` : t;
    else out += `<span class="t-p">${t}</span>`;
  }
  return out + html(code.slice(last));
}

// A JavaScript string literal for a value, as it would be printed.
const lit = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

function samples(t) {
  const highlightFn = (text, query) => text.replace(new RegExp(escape(query), 'giu'), (m) => `<mark>${m}</mark>`);
  const words = ['c++', 'node.js', 'a|b'];
  const any = new RegExp(words.map((w) => escape(w)).join('|'), 'u');
  return {
    basic: [
      `import { escape } from 'escapecat';`,
      ``,
      `escape('1.5$');             // ${lit(escape('1.5$'))}`,
      `escape('(cats) && [dogs]'); // ${lit(escape('(cats) && [dogs]'))}`,
      ``,
      'const price = new RegExp(`^${escape(\'$9.99\')}$`);',
      `price.test('$9.99'); // ${new RegExp(`^${escape('$9.99')}$`).test('$9.99')}`,
      `price.test('$9x99'); // ${new RegExp(`^${escape('$9.99')}$`).test('$9x99')}`
    ].join('\n'),
    search: [
      `import { escape } from 'escapecat';`,
      ``,
      `// ${t.codeCommentHighlight}`,
      `function highlight(text, query) {`,
      `  const re = new RegExp(escape(query), 'giu');`,
      '  return text.replace(re, (m) => `<mark>${m}</mark>`);',
      `}`,
      ``,
      `highlight('Is C++ faster than C?', 'c++');`,
      `// ${lit(highlightFn('Is C++ faster than C?', 'c++'))}`
    ].join('\n'),
    install: [
      `import { install } from 'escapecat';`,
      ``,
      `install(); // ${t.codeCommentInstall}`,
      `RegExp.escape('a.b'); // ${lit(escape('a.b'))}`
    ].join('\n'),
    cjs: [
      `const { escape } = require('escapecat');`,
      ``,
      `const words = ['c++', 'node.js', 'a|b'];`,
      `const any = new RegExp(words.map(escape).join('|'), 'u');`,
      `any.test('I like node.js'); // ${any.test('I like node.js')}`,
      `any.test('nodexjs');        // ${any.test('nodexjs')}`
    ].join('\n'),
    types: [
      `export declare function escape(string: string): string;`,
      `export declare function install(): boolean;`
    ].join('\n')
  };
}

// ---------------------------------------------------------------- chart
const fmtOps = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n));
function chart(t) {
  const implLabel = {
    'escapecat (native path)': t.benchImplNativePath,
    'RegExp.escape (native)': t.benchImplNative,
    'escapecat (portable)': t.benchImplPortable
  };
  const colors = {
    'escapecat (native path)': 'b-ec',
    'escapecat (portable)': 'b-port',
    'RegExp.escape (native)': 'b-native',
    'escape-string-regexp': 'b-esr',
    'lodash.escaperegexp': 'b-lodash'
  };
  const groups = Object.entries(bench.results);
  const inputLabels = [t.benchIn1, t.benchIn2, t.benchIn3, t.benchIn4, t.benchIn5];
  const W = 760, labelW = 210, valW = 64, barMax = W - labelW - valW - 10, rowH = 20, groupGap = 30;
  let y = 4;
  let body = '';
  groups.forEach(([, row], gi) => {
    const max = Math.max(...Object.values(row));
    body += `<text class="grp" x="0" y="${y + 14}">${inputLabels[gi]}</text>`;
    y += 24;
    for (const [name, ops] of Object.entries(row)) {
      const w = Math.max(2, Math.round((ops / max) * barMax));
      body += `<text class="lbl" x="0" y="${y + 13}">${implLabel[name] || name}</text>`;
      body += `<rect x="${labelW}" y="${y + 2}" width="${w}" height="${rowH - 6}" rx="5" class="${colors[name]}"><title>${implLabel[name] || name}: ${ops.toLocaleString('en-US')} ops/s</title></rect>`;
      body += `<text class="val" x="${labelW + w + 8}" y="${y + 13}">${fmtOps(ops)}</text>`;
      y += rowH;
    }
    y += groupGap - 10;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${y}" role="img" aria-label="${t.benchTitle}">${body}</svg>`;
}

// ---------------------------------------------------------------- comparison
// Output of escape-string-regexp 5.0.0 and lodash.escaperegexp 4.1.2,
// recorded with bench/compare.mjs. The escapecat column is computed live.
const C = String.fromCharCode;
const COMPARE = [
  ['1.5', '1\\.5', '1\\.5'],
  ['a-z', 'a\\x2dz', 'a-z'],
  ['/', '/', '/'],
  ['&&', '&&', '&&'],
  [' ', ' ', ' '],
  ['\n', '\n', '\n'],
  [C(0x2028), C(0x2028), C(0x2028)],
  [C(0xd800), C(0xd800), C(0xd800)]
];
const show = (s) => JSON.stringify(s).replace(/[\u2028\ud800]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));
const htmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const compareRows = COMPARE.map(([input, esr, lodash]) => {
  const ours = escape(input);
  const mark = (ok) => `<span class="mk ${ok ? 'y' : 'n'}">${icon(ok ? 'check' : 'x')}</span>`;
  const cell = (v) => `<td class="m">${mark(v === ours)}${htmlEsc(show(v))}</td>`;
  return `<tr><td class="m">${htmlEsc(show(input))}</td><td class="m hl">${mark(true)}${htmlEsc(show(ours))}</td>${cell(esr)}${cell(lodash)}</tr>`;
}).join('');

// ---------------------------------------------------------------- rules
// One chip per escaping rule, computed with the real escape().
function rules() {
  const items = [
    ['1', '1', true], ['.', '.'], ['-', '-'], ['space', ' '],
    ['tab', C(9)],['/', '/'], ['U+2028', C(0x2028)], ['U+D800', C(0xd800)]
  ];
  return items.map(([label, value, first]) => {
    const out = first ? escape(value) : escape('_' + value).slice(1);
    return `<div class="rule"><b>${htmlEsc(label)}</b><span>${htmlEsc(out)}</span></div>`;
  }).join('');
}

// ---------------------------------------------------------------- specimen
// The specimen sheet: every printable ASCII character as a toggle button.
// Red cells are always escaped, a red corner marks the ones escaped only at
// the start of a string.
function cells() {
  let out = '';
  for (let cp = 0x20; cp <= 0x7e; cp++) {
    const c = C(cp);
    const mid = escape('_' + c).slice(1);
    const first = escape(c);
    const cls = mid !== c ? ' x' : first !== c ? ' f' : '';
    const label = cp === 0x20 ? 'SP' : htmlEsc(c);
    out += `<button type="button" class="cell${cls}" data-cp="${cp}" aria-label="U+${cp.toString(16).toUpperCase().padStart(4, '0')} ${label}" :aria-pressed="sel === ${cp} ? 'true' : 'false'" :tabindex="sel === ${cp} ? '0' : '-1'" @click="sel = ${cp}"><span class="ch" v-pre>${label}</span><span class="es" v-pre>${htmlEsc(mid)}</span></button>`;
  }
  return out;
}

// ---------------------------------------------------------------- page
const kb = (n) => (n / 1024).toFixed(2).replace(/0$/, '') + ' KB';

function page(lang) {
  const t = strings[lang];
  const index = LANGS.indexOf(lang);
  const rootPath = lang === 'en' ? '' : '../';
  const code = samples(t);
  const tabNames = [t.tabBasic, t.tabSearch, t.tabInstall, t.tabCjs];
  const tabKeys = ['basic', 'search', 'install', 'cjs'];
  const tabs = tabNames.map((name, i) =>
    `<button type="button" role="tab" id="tab-${i}" aria-controls="panel-${i}" :aria-selected="tab === ${i} ? 'true' : 'false'" :tabindex="tab === ${i} ? '0' : '-1'" @click="tab = ${i}">${name}</button>`
  ).join('\n        ');
  const panels = tabKeys.map((k, i) =>
    `<div role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}" tabindex="0" v-show="tab === ${i}"${i ? ' style="display:none"' : ''}><div class="win-body"><div class="ln" aria-hidden="true">${code[k].split('\n').map((_, n) => n + 1).join('<br>')}</div><pre class="code" v-pre>${highlight(code[k])}</pre></div></div>`
  ).join('\n      ');
  const langOptions = LANGS.map((l, i) =>
    `<li role="option" id="lang-opt-${i}" aria-selected="${i === index}" :class="active === ${i} ? 'lb-opt active' : 'lb-opt'" @click="ui.lbChoose(${i}, (o, a) => { open = o; active = a })" @mousemove="active = ${i}" lang="${LANG_INFO[l].hreflang}"><span>${LANG_INFO[l].name}</span>${i === index ? icon('check') : `<small>${LANG_INFO[l].code}</small>`}</li>`
  ).join('\n          ');
  const langs = LANGS.map((l) => ({ code: l, href: rootPath + (l === 'en' ? '' : l + '/') || './' }));
  for (const l of langs) if (l.href === '') l.href = './';
  const alternates = LANGS.map((l) => `<link rel="alternate" hreflang="${LANG_INFO[l].hreflang}" href="${urlFor(l)}">`).concat(`<link rel="alternate" hreflang="x-default" href="${SITE}">`).join('\n');
  const redirect = lang !== 'en' ? '' : `try {
      var k = 'escapecat:lang', c = localStorage.getItem(k);
      if (!c) {
        var n = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase().slice(0, 2);
        localStorage.setItem(k, n === 'pt' || n === 'es' || n === 'ja' ? n : 'en');
        if (n === 'pt' || n === 'es' || n === 'ja') location.replace(n + '/');
      }
    } catch (e) {}`;
  // Structured data: the package, the FAQ shown on the page and, on the
  // translated pages, a breadcrumb back to the English root.
  const plain = (s) => s.replace(/<[^>]+>/g, '');
  const graph = [{
    '@type': 'SoftwareSourceCode',
    name: 'escapecat',
    image: SITE + 'og.png',
    description: t.description,
    url: urlFor(lang),
    codeRepository: 'https://github.com/kwy404/escapecat',
    programmingLanguage: 'JavaScript',
    runtimePlatform: ['Node.js', 'Bun', 'Deno', 'Web browsers'],
    license: 'https://opensource.org/licenses/MIT',
    version: JSON.parse(read('package.json')).version,
    inLanguage: LANG_INFO[lang].hreflang,
    author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' }
  }, {
    '@type': 'FAQPage',
    inLanguage: LANG_INFO[lang].hreflang,
    mainEntity: [1, 2, 3, 4, 5].map((n) => ({
      '@type': 'Question',
      name: plain(t[`faq${n}q`]),
      acceptedAnswer: { '@type': 'Answer', text: plain(t[`faq${n}a`]) }
    }))
  }];
  if (lang !== 'en') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'escapecat', item: SITE },
        { '@type': 'ListItem', position: 2, name: LANG_INFO[lang].name, item: urlFor(lang) }
      ]
    });
  }
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  const jsStrings = JSON.stringify({
    kindLead: t.kindLead, kindSyntax: t.kindSyntax, kindControl: t.kindControl, kindPunct: t.kindPunct,
    kindSpace: t.kindSpace, kindSurrogate: t.kindSurrogate, kindPlain: t.kindPlain, presetLone: t.presetLone
  });

  const jsq = (v) => v.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const install = `<div v-data="{ copied: false }"><div class="install"><span><span class="p" aria-hidden="true">$ </span>npm i escapecat</span>
          <button type="button" :class="copied ? 'copy done' : 'copy'" aria-label="${t.copyLabel}" @click="ec.copy('npm i escapecat').then(() => { copied = true; setTimeout(() => { copied = false }, 1600) })"><span v-show="!copied">${icon('copy')}</span><span v-show="copied" style="display:none">${icon('check')}</span><span>{ copied ? '${jsq(t.copied)}' : '${jsq(t.copy)}' }</span></button>
          <span class="vh" aria-live="polite">{ copied ? '${jsq(t.copied)}' : '' }</span></div></div>`;
  const langLinks = LANGS.map((l, i) =>
    `<li><a href="${langs[i].href}" lang="${LANG_INFO[l].hreflang}"${i === index ? ' aria-current="page"' : ''}>${icon('globe')}${LANG_INFO[l].name}</a></li>`
  ).join('');
  const heroOut = htmlEsc(escape('(cats) && [dogs]')).replace(/\\(x[0-9a-f]{2}|u[0-9a-f]{4}|[^xu])/g, '<span class="esc">\\$1</span>');

  const specials = {
    url: urlFor(lang),
    root: rootPath,
    home: lang === 'en' ? './' : '../' + (lang === 'en' ? '' : lang + '/'),
    alternates,
    redirect,
    jsonld,
    mark: art.mark(),
    cat: art.cat('c', t.altCat),
    'art:sleepy': art.sleepy('s', t.altSleepy),
    'art:inspect': art.inspect('i', t.altInspect),
    cells: cells(),
    install,
    langLinks,
    heroOut,
    rules: rules(),
    gzipNum: (size.strippedGzip / 1024).toFixed(1),
    langIndex: String(index),
    langCode: LANG_INFO[lang].code,
    langOptions,
    langs: `Object.assign(${JSON.stringify(langs)}, { current: ${index} })`,
    strings: jsStrings,
    tabs,
    panels,
    chart: chart(t),
    machine: `Node ${bench.node}, ${bench.cpu}, ${bench.platform}, ${bench.date}. escape-string-regexp ${bench.versions['escape-string-regexp']}, lodash.escaperegexp ${bench.versions['lodash.escaperegexp']}.`,
    gzip: kb(size.strippedGzip),
    'size.stripped': kb(size.stripped),
    'size.gzip': kb(size.strippedGzip),
    'size.brotli': kb(size.strippedBrotli),
    compareRows,
    lib
  };

  let html = template.replace('{{@pagejs}}', () => pageJs).replace(/\{\{([@a-zA-Z0-9:._-]+)\}\}/g, (all, key) => {
    if (key.startsWith('@icon:')) return icon(key.slice(6));
    if (key.startsWith('@code:')) return highlight(code[key.slice(6)]);
    if (key.startsWith('@')) {
      const v = specials[key.slice(1)];
      if (v === undefined) throw new Error(`unknown placeholder ${all}`);
      return v;
    }
    if (key.startsWith('js:')) {
      const v = t[key.slice(3)];
      if (v === undefined) throw new Error(`missing string ${key}`);
      return v.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    }
    if (!(key in t)) throw new Error(`missing string ${key}`);
    return t[key];
  });
  if (/\{\{[@a-zA-Z]/.test(html)) throw new Error('unreplaced placeholder');
  return html;
}

// ---------------------------------------------------------------- 404
function notFound() {
  const t = strings.en;
  // The page's own theme tokens, so the 404 follows the same switch.
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  const tokens = style.slice(0, style.indexOf('/* ------------------------------------------------------------------ base */'));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 | escapecat</title>
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/escapecat/favicon.svg" type="image/svg+xml">
<script>
  (function () {
    var r = document.documentElement, t;
    try { t = localStorage.getItem('voodoo:theme'); t = t && t.replace(/"/g, ''); if (t === 'dark' || t === 'light') r.setAttribute('data-theme', t); } catch (e) {}
    var dark = r.getAttribute('data-theme') ? r.getAttribute('data-theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    r.style.colorScheme = dark ? 'only dark' : 'only light';
    document.querySelector('meta[name="color-scheme"]').setAttribute('content', r.style.colorScheme);
  })();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/monsooncss@0.2.0/dist/monsoon.min.css">
<style>${tokens}
  body { margin: 0; min-height: 100vh; background: var(--paper); color: var(--ink); font-family: var(--sans); overflow-x: clip; }
  .i-ink { fill: currentColor; } .i-line { stroke: currentColor; fill: none; } .i-red { fill: var(--red); } .i-red-s { stroke: var(--red); fill: none; } .i-paper { fill: var(--paper); } .i-paper-s { stroke: var(--paper); fill: none; }
  main { width: min(1320px, 100% - 48px); margin-inline: auto; padding-block: 24px 48px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 24px; align-items: end; }
  .top { grid-column: 1 / -1; display: flex; justify-content: space-between; border-top: 3px solid var(--ink); border-bottom: 1px solid var(--ink); padding-block: .55rem; font: 700 .74rem var(--sans); letter-spacing: .14em; text-transform: uppercase; }
  h1 { grid-column: 1 / span 7; margin: 2rem 0 0; font: 900 clamp(7rem, 30vw, 26rem)/.8 var(--sans); font-stretch: 70%; letter-spacing: -.05em; color: var(--red); }
  .art { grid-column: 8 / span 5; display: block; width: 100%; height: auto; }
  .txt { grid-column: 1 / span 7; border-top: 1px solid var(--ink); margin-top: 2rem; padding-top: 1rem; }
  p.t { margin: 0; font: 900 clamp(1.8rem, 4vw, 3rem)/1 var(--sans); font-stretch: 80%; }
  p.s { margin: .6rem 0 0; font: italic 400 1.2rem/1.45 var(--serif); color: var(--ink-2); }
  a.home { display: inline-flex; margin-top: 1.6rem; padding: .9rem 1.4rem; background: var(--ink); color: var(--paper); font-weight: 800; text-decoration: none; }
  a.home:hover { background: var(--red); color: #fff; }
  a.home:focus-visible { outline: 2px solid var(--red); outline-offset: 3px; }
  @media (max-width: 720px) { h1, .art, .txt { grid-column: 1 / -1; } .art { max-width: 320px; } }
</style>
</head>
<body>
<main>
  <div class="top"><span>escapecat</span><span>404</span></div>
  <h1>404</h1>
  ${art.away('q')}
  <div class="txt">
    <p class="t">${t.notFoundTitle}</p>
    <p class="s">${t.notFoundText}</p>
    <a class="home" href="/escapecat/">${t.notFoundHome}</a>
  </div>
</main>
</body>
</html>
`;
}

// ---------------------------------------------------------------- write
const outputs = {};
for (const lang of LANGS) outputs[lang === 'en' ? 'docs/index.html' : `docs/${lang}/index.html`] = page(lang);
outputs['docs/404.html'] = notFound();
outputs['docs/robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;
outputs['docs/sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((l) => `  <url>
    <loc>${urlFor(l)}</loc>
    <lastmod>${LASTMOD}</lastmod>
${LANGS.map((a) => `    <xhtml:link rel="alternate" hreflang="${LANG_INFO[a].hreflang}" href="${urlFor(a)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}"/>
  </url>`).join('\n')}
</urlset>
`;
outputs['docs/.nojekyll'] = '';

// Brand images from the same drawings as the page. docs/og.png is rendered
// from docs/og.svg by scripts/og.mjs.
const cardText = { title: strings.en.ogTitle, line1: strings.en.heroH1a, line2: strings.en.heroH1b, sub: 'RegExp.escape for every engine. Spec exact, about 1 KB.' };
outputs['docs/og.svg'] = brand.card('dark', { width: 1200, height: 630, ...cardText });
outputs['docs/favicon.svg'] = brand.logo();
outputs['assets/logo.svg'] = brand.logo();
outputs['assets/banner-light.svg'] = brand.card('light', { width: 1280, height: 520, ...cardText });
outputs['assets/banner-dark.svg'] = brand.card('dark', { width: 1280, height: 520, ...cardText });

// The inlined module must parse.
const tmp = mkdtempSync(join(tmpdir(), 'escapecat-site-'));
try {
  for (const [file, html] of Object.entries(outputs)) {
    if (!file.endsWith('.html')) continue;
    if (/[\u2013\u2014]/.test(html)) throw new Error(`${file} contains an en or em dash`);
    const modules = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const classic = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    modules.forEach((code, i) => {
      const p = join(tmp, `m${i}.mjs`);
      writeFileSync(p, code);
      execFileSync(process.execPath, ['--check', p]);
    });
    classic.forEach((code, i) => {
      const p = join(tmp, `c${i}.cjs`);
      writeFileSync(p, code);
      execFileSync(process.execPath, ['--check', p]);
    });
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// Optional: every class must exist in Monsoon (or in the page's own CSS).
if (process.env.MONSOON_CSS) {
  const css = readFileSync(process.env.MONSOON_CSS, 'utf8');
  const html = outputs['docs/index.html'];
  const own = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  const used = new Set();
  for (const m of html.matchAll(/\sclass="([^"]+)"/g)) m[1].split(/\s+/).forEach((c) => c && used.add(c));
  const missing = [...used].filter((c) => {
    const sel = '.' + c.replace(/[:.[\]/]/g, (x) => '\\' + x);
    return !css.includes(sel) && !own.includes('.' + c) && !c.startsWith('glyphfox') && !c.startsWith('gf-') && !c.startsWith('t-');
  });
  if (missing.length) console.log('classes not found in Monsoon or page CSS:', missing.join(' '));
  else console.log('all classes found in Monsoon or page CSS');
}

for (const [file, content] of Object.entries(outputs)) write(file, content);
console.log(`wrote ${Object.keys(outputs).join(', ')}`);
