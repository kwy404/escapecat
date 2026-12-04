// Standalone brand images built from the same drawings as the website:
// the social card (og.svg, rendered to og.png by scripts/og.mjs), the
// favicon, the logo and the README banners. They cannot use the page CSS,
// so each one carries the illustration colors for its theme.
import { mascot, mark } from './art.mjs';

const ILL = {
  light: { shadow: 'rgba(120,60,30,.16)', whisker: 'rgba(43,31,74,.45)', card: '#ffffff', line: 'rgba(27,21,48,.12)', text: '#2a2342', dash: 'rgba(27,21,48,.3)', z: '#7c5cff' },
  dark: { shadow: 'rgba(0,0,0,.45)', whisker: 'rgba(255,255,255,.35)', card: '#1e1a3a', line: 'rgba(255,255,255,.12)', text: '#ece8ff', dash: 'rgba(255,255,255,.3)', z: '#c9b8ff' }
};

const illStyle = (theme) => {
  const c = ILL[theme];
  return `<style>.ill-shadow{fill:${c.shadow}}.ill-whisker{stroke:${c.whisker};fill:none}.ill-card{fill:${c.card};stroke:${c.line};stroke-width:1.5}.ill-card-fill{fill:${c.card}}.ill-text{fill:${c.text}}.ill-dash{stroke:${c.dash};fill:none}.ill-z{fill:${c.z}}.ill-eye{fill:#fff}</style>`;
};

// Nested <svg> elements keep the drawings' own viewBox.
const place = (svg, x, y, w, h) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);

const PALETTE = {
  light: { bg1: '#fff7ef', bg2: '#f1fbf8', ink: '#1b1530', ink2: '#4b4462', glow1: '#ffb38a', glow2: '#8ff0df', glow3: '#c9b8ff', pill: '#ffffff', pillLine: 'rgba(27,21,48,.12)' },
  dark: { bg1: '#0b0a16', bg2: '#10202a', ink: '#f4f1ff', ink2: '#c5bfdc', glow1: '#ff6a3d', glow2: '#0fb5a0', glow3: '#6b4dff', pill: '#17142c', pillLine: 'rgba(255,255,255,.14)' }
};

const FONT_DISPLAY = "'Bricolage Grotesque', 'Segoe UI', Arial, sans-serif";
const FONT_MONO = "'JetBrains Mono', Consolas, monospace";

/** A wide card: mascot on the right, name, headline and install pill on the left. */
export function card(theme, { width, height, title, line1, line2, sub }) {
  const p = PALETTE[theme];
  const s = height / 630;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
<title>${title}</title>${illStyle(theme)}
<defs>
  <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.bg1}"/><stop offset="1" stop-color="${p.bg2}"/></linearGradient>
  <radialGradient id="cg1" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${p.glow1}" stop-opacity=".7"/><stop offset="1" stop-color="${p.glow1}" stop-opacity="0"/></radialGradient>
  <radialGradient id="cg2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${p.glow2}" stop-opacity=".6"/><stop offset="1" stop-color="${p.glow2}" stop-opacity="0"/></radialGradient>
  <radialGradient id="cg3" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${p.glow3}" stop-opacity=".5"/><stop offset="1" stop-color="${p.glow3}" stop-opacity="0"/></radialGradient>
  <linearGradient id="ctext" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6a3d"/><stop offset=".45" stop-color="#ff4f8b"/><stop offset="1" stop-color="#7c5cff"/></linearGradient>
</defs>
<rect width="${width}" height="${height}" fill="url(#cbg)"/>
<circle cx="${width * 0.78}" cy="${height * 0.42}" r="${340 * s}" fill="url(#cg1)"/>
<circle cx="${width * 0.95}" cy="${height * 0.1}" r="${300 * s}" fill="url(#cg2)"/>
<circle cx="${width * 0.1}" cy="${height * 0.95}" r="${320 * s}" fill="url(#cg3)"/>
${place(mark('og'), 64 * s, 60 * s, 64 * s, 64 * s)}
<text x="${144 * s}" y="${104 * s}" font-family="${FONT_DISPLAY}" font-weight="800" font-size="${40 * s}" letter-spacing="-1" fill="${p.ink}">escape<tspan fill="#ff7a45">cat</tspan></text>
<text x="${64 * s}" y="${270 * s}" font-family="${FONT_DISPLAY}" font-weight="800" font-size="${82 * s}" letter-spacing="-3" fill="${p.ink}">${line1}</text>
<text x="${64 * s}" y="${360 * s}" font-family="${FONT_DISPLAY}" font-weight="800" font-size="${82 * s}" letter-spacing="-3" fill="url(#ctext)">${line2}</text>
<text x="${64 * s}" y="${428 * s}" font-family="${FONT_DISPLAY}" font-weight="500" font-size="${26 * s}" fill="${p.ink2}">${sub}</text>
<rect x="${64 * s}" y="${476 * s}" width="${330 * s}" height="${64 * s}" rx="${18 * s}" fill="${p.pill}" stroke="${p.pillLine}"/>
<text x="${92 * s}" y="${517 * s}" font-family="${FONT_MONO}" font-weight="600" font-size="${26 * s}" fill="${p.ink}"><tspan fill="#14b8a6">$ </tspan>npm i escapecat</text>
${place(mascot('ogm'), width - 450 * s, 150 * s, 410 * s, 410 * s * 320 / 340)}
</svg>
`;
}

/** Square logo: the mark tile. */
export function logo() {
  return mark('lg').replace('<svg class="mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128" role="img" aria-label="escapecat logo"><title>escapecat</title>') + '\n';
}
