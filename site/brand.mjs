// Standalone brand images built from the same ink drawings as the website:
// the social card (og.svg, rendered to og.png by scripts/og.mjs), the
// favicon, the logo and the README banners. They cannot use the page CSS,
// so each one carries the colours of its paper.
import { cat, mark } from './art.mjs';

const PAPER = {
  light: { paper: '#f2ede3', ink: '#141414', ink2: '#57534c', red: '#e3001b' },
  dark: { paper: '#0f0f0e', ink: '#ede7da', ink2: '#b1ab9e', red: '#ff3b2f' }
};

const style = (c) => `<style>.i-ink{fill:${c.ink}}.i-line{stroke:${c.ink};fill:none}.i-red{fill:${c.red}}.i-red-s{stroke:${c.red};fill:none}.i-paper{fill:${c.paper}}.i-paper-s{stroke:${c.paper};fill:none}</style>`;

// Nested <svg> elements keep the drawings' own viewBox.
const place = (svg, x, y, w, h) => svg
  .replace(/^<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(?:width|height|x|y)="[^"]*"/g, '')}>`)
  .replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);

const SANS = "Archivo, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'IBM Plex Mono', Consolas, monospace";

/** A magazine cover: masthead, rules, headline, the ink cat. */
export function card(theme, { width, height, title, line1, line2, sub }) {
  const c = PAPER[theme];
  const s = height / 630;
  const m = 56 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
<title>${title}</title>${style(c)}
<rect width="${width}" height="${height}" fill="${c.paper}"/>
<text x="${m - 6 * s}" y="${150 * s}" font-family="${SANS}" font-weight="900" font-stretch="112%" font-size="${172 * s}" letter-spacing="${-8 * s}" fill="${c.ink}">escape<tspan fill="${c.red}">cat</tspan></text>
<rect x="${m}" y="${178 * s}" width="${width - 2 * m}" height="${5 * s}" fill="${c.ink}"/>
<text xml:space="preserve" x="${m}" y="${206 * s}" font-family="${SANS}" font-weight="700" font-size="${15 * s}" letter-spacing="${2.4 * s}" fill="${c.ink}">NO. 01   ECMASCRIPT 2025   22.2.5.1 REGEXP.ESCAPE</text>
<rect x="${m}" y="${218 * s}" width="${width - 2 * m}" height="${1.5 * s}" fill="${c.ink}"/>
<text x="${m}" y="${340 * s}" font-family="${SANS}" font-weight="900" font-stretch="72%" font-size="${104 * s}" letter-spacing="${-3 * s}" fill="${c.ink}">${line1}</text>
<text x="${m}" y="${436 * s}" font-family="${SANS}" font-weight="900" font-stretch="72%" font-size="${104 * s}" letter-spacing="${-3 * s}" fill="${c.red}">${line2}</text>
<text x="${m}" y="${500 * s}" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="${30 * s}" fill="${c.ink2}">${sub}</text>
<rect x="${m}" y="${532 * s}" width="${330 * s}" height="${56 * s}" fill="none" stroke="${c.ink}" stroke-width="${1.5 * s}"/>
<text x="${m + 20 * s}" y="${568 * s}" font-family="${MONO}" font-size="${24 * s}" fill="${c.ink}"><tspan fill="${c.red}">$ </tspan>npm i escapecat</text>
${place(cat('og'), width - m - 360 * s, 222 * s, 360 * s, 360 * s * 470 / 420)}
</svg>
`;
}

/** Square logo: the cat head in its bracket, on paper. */
export function logo() {
  const c = PAPER.light;
  return mark().replace('<svg class="mark" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128" role="img" aria-label="escapecat logo"><title>escapecat</title>${style(c)}<rect width="64" height="64" fill="${c.paper}"/>`) + '\n';
}
