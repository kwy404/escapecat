// Renders docs/og.svg to docs/og.png (1200x630) with a local Chrome or Edge,
// because many platforms ignore SVG social images. Run after build-site.mjs:
//
//   CHROME=/path/to/chrome node scripts/og.mjs
//
// Without CHROME it tries the usual install paths. The page loads the site
// fonts from Google Fonts so the card matches the website.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const candidates = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) throw new Error('no Chrome or Edge found; set CHROME');

const svg = readFileSync(new URL('../docs/og.svg', import.meta.url), 'utf8');
const out = fileURLToPath(new URL('../docs/og.png', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'escapecat-og-'));
try {
  const html = join(dir, 'og.html');
  writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400&family=Newsreader:ital,opsz,wght@1,6..72,400&display=block">
<style>html,body{margin:0;width:1200px;height:630px;overflow:hidden}svg{display:block}</style>
</head><body>${svg}</body></html>`);
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--user-data-dir=${join(dir, 'profile')}`, '--window-size=1200,630',
    '--virtual-time-budget=5000', `--screenshot=${out}`, pathToFileURL(html).href
  ], { stdio: 'ignore' });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`wrote docs/og.png (${statSync(out).size} bytes)`);
