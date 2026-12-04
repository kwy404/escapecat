// Ink brush drawings for the website, written by hand as SVG.
//
// Every drawing uses a few classes so it prints on either paper:
//   i-ink     filled with the ink colour (currentColor)
//   i-line    stroked with the ink colour
//   i-red     filled with the signal red
//   i-red-s   stroked with the signal red
//   i-paper   the paper colour (eyes, dry brush marks)
// The page CSS defines them; brand.mjs inlines them for standalone files.
// Ids are prefixed so several drawings can share a page.

/** The ink bleed: a light displacement that roughens every edge. */
const bleed = (p, scale = 3.5) => `<filter id="${p}b" x="-6%" y="-8%" width="112%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${scale}"/></filter>`;

/** The cat on the cover: sitting, stepping out of a red square bracket. */
export function cat(p = 'c', label = 'The escapecat cat, drawn in ink, stepping out of a red square bracket') {
  return `<svg class="art cat" viewBox="0 0 420 470" width="420" height="470" role="img" aria-label="${label}">
<defs>${bleed(p)}</defs>
<g filter="url(#${p}b)">
  <path class="i-red" d="M46 34 H170 V84 H104 V392 H170 V442 H46 Z"/>
  <path class="i-ink" d="M28 452 C140 443 300 444 404 449 C300 455 140 458 28 459 Z"/>
  <path class="i-ink" d="M196 128 C191 98 195 72 204 50 C222 70 237 87 248 100 Z"/>
  <path class="i-ink" d="M262 98 C277 83 293 67 314 52 C320 78 320 104 313 132 Z"/>
  <path class="i-ink" d="M191 152 C189 112 218 91 255 91 C292 91 318 114 318 153 C318 191 289 213 255 213 C220 213 193 191 191 152 Z"/>
  <path class="i-ink" d="M222 204 C195 230 185 272 189 320 C192 362 185 402 181 442 L262 442 C262 425 268 414 279 409 C291 418 297 430 299 442 L374 442 C389 396 385 330 358 279 C331 230 295 208 268 207 Z"/>
  <path class="i-line" d="M202 326 C190 357 170 384 150 393" stroke-width="28" stroke-linecap="round"/>
  <ellipse class="i-ink" cx="140" cy="394" rx="24" ry="11"/>
  <path class="i-line" d="M372 432 C412 424 421 380 403 349 C394 334 381 333 375 344" stroke-width="17" stroke-linecap="round"/>
</g>
<path class="i-paper" d="M213 149 C221 139 234 139 241 149 C234 156 221 156 213 149 Z"/>
<path class="i-paper" d="M268 149 C275 139 288 139 296 149 C288 156 275 156 268 149 Z"/>
<ellipse class="i-ink" cx="228" cy="148" rx="2.4" ry="6"/>
<ellipse class="i-ink" cx="282" cy="148" rx="2.4" ry="6"/>
<path class="i-red" d="M248 170 L262 170 L255 178 Z"/>
<g class="i-line" stroke-width="2.4" stroke-linecap="round">
  <path d="M196 172 C170 168 150 170 128 177"/><path d="M198 183 C176 185 157 191 141 202"/>
  <path d="M314 172 C338 166 358 166 382 172"/><path d="M312 183 C334 185 352 191 367 202"/>
</g>
<g class="i-paper-s" stroke-width="2" stroke-linecap="round" opacity=".55">
  <path d="M214 252 C230 242 251 240 270 248"/><path d="M205 302 C219 292 236 290 251 296"/>
  <path d="M330 300 C340 330 342 362 338 392"/><path d="M230 110 C244 104 262 104 276 110"/>
</g>
</svg>`;
}

/** Header and footer mark: the cat head inside a red bracket. */
export function mark() {
  return `<svg class="mark" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
<path class="i-red" d="M6 6 H24 V14 H14 V50 H24 V58 H6 Z"/>
<path class="i-ink" d="M27 30 C26 24 27 18 29 13 C33 17 36 20 38 23 Z"/>
<path class="i-ink" d="M44 23 C47 20 50 17 54 13 C56 18 56 24 55 30 Z"/>
<path class="i-ink" d="M26 36 C26 27 32 22 41 22 C50 22 56 27 56 36 C56 45 49 50 41 50 C33 50 26 45 26 36 Z"/>
<path class="i-paper" d="M31 35 C33 32 37 32 39 35 C37 37 33 37 31 35 Z"/>
<path class="i-paper" d="M43 35 C45 32 49 32 51 35 C49 37 45 37 43 35 Z"/>
<path class="i-red" d="M39 40 L43 40 L41 42.5 Z"/>
</svg>`;
}

/** Why section: the paw taps the unescaped dot in 1.5, a proofreader marks it. */
export function inspect(p = 'i', label = 'The cat taps the dot in 1.5, which an unescaped pattern reads as any character') {
  return `<svg class="art" viewBox="0 0 460 340" width="460" height="340" role="img" aria-label="${label}">
<defs>${bleed(p, 3)}</defs>
<text class="i-ink" x="178" y="292" text-anchor="end" font-family="Archivo, sans-serif" font-weight="900" font-stretch="75%" font-size="230">1</text>
<text class="i-ink" x="236" y="292" font-family="Archivo, sans-serif" font-weight="900" font-stretch="75%" font-size="230">5</text>
<circle class="i-ink" cx="207" cy="274" r="17"/>
<ellipse class="i-red-s" cx="207" cy="272" rx="33" ry="30" stroke-width="4" transform="rotate(-12 207 272)"/>
<path class="i-red-s" d="M236 290 C286 318 336 322 380 316" stroke-width="3" stroke-linecap="round"/>
<text class="i-red" x="388" y="324" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="28">&#92;.</text>
<g filter="url(#${p}b)">
  <path class="i-ink" d="M190 -10 C196 60 190 150 186 222 L232 222 C230 150 236 70 250 -10 Z"/>
  <path class="i-ink" d="M180 226 C180 210 194 204 209 204 C226 204 240 210 240 226 C240 240 226 246 209 246 C194 246 180 240 180 226 Z"/>
</g>
<g class="i-paper-s" stroke-width="2.4" stroke-linecap="round"><path d="M199 236 L201 245 M209 238 L209 247 M219 236 L217 245"/><path d="M224 20 C220 80 218 130 216 180" opacity=".5"/></g>
</svg>`;
}

/** Empty playground: the cat asleep between two brackets. */
export function sleepy(p = 's', label = 'The cat asleep between two square brackets') {
  return `<svg class="art sleepy" viewBox="0 0 260 150" width="260" height="150" role="img" aria-label="${label}">
<defs>${bleed(p, 2.5)}</defs>
<g filter="url(#${p}b)">
  <path class="i-red" d="M16 20 H50 V34 H32 V116 H50 V130 H16 Z"/>
  <path class="i-red" d="M244 20 H210 V34 H228 V116 H210 V130 H244 Z"/>
  <path class="i-ink" d="M70 122 C64 88 96 66 134 66 C172 66 200 90 194 122 Z"/>
  <path class="i-ink" d="M62 122 C58 100 72 86 92 86 C110 86 120 100 118 122 Z"/>
  <path class="i-ink" d="M68 96 L70 74 L84 88 Z"/><path class="i-ink" d="M96 86 L108 72 L112 94 Z"/>
  <path class="i-line" d="M192 118 C200 134 150 136 108 130" stroke-width="10" stroke-linecap="round"/>
</g>
<path class="i-paper-s" d="M78 106 C82 110 88 110 92 106" stroke-width="2.2" stroke-linecap="round"/>
<text class="i-red" x="146" y="52" font-family="Newsreader, serif" font-style="italic" font-size="26">z</text>
<text class="i-red" x="166" y="34" font-family="Newsreader, serif" font-style="italic" font-size="18">z</text>
</svg>`;
}

/** 404: the cat walks away, its tail a question mark. */
export function away(p = 'q', label = 'The cat walks away from a bracket, its tail curled like a question mark') {
  return `<svg class="art" viewBox="0 0 340 300" width="340" height="300" role="img" aria-label="${label}">
<defs>${bleed(p)}</defs>
<g filter="url(#${p}b)">
  <path class="i-red" d="M24 52 H84 V72 H48 V244 H84 V264 H24 Z"/>
  <path class="i-ink" d="M20 278 C120 270 240 270 330 276 C240 281 120 283 20 284 Z"/>
  <path class="i-ink" d="M130 262 C118 214 132 164 172 152 C214 140 246 170 250 212 C253 238 246 256 236 266 Z"/>
  <path class="i-ink" d="M150 120 C148 96 164 82 186 82 C208 82 222 98 220 120 C218 140 204 152 186 152 C166 152 152 140 150 120 Z"/>
  <path class="i-ink" d="M154 104 L156 66 L176 88 Z"/><path class="i-ink" d="M196 86 L216 64 L218 104 Z"/>
  <path class="i-line" d="M244 238 C280 232 300 200 296 170 C292 140 262 132 250 152 C244 162 248 174 258 176" stroke-width="13" stroke-linecap="round"/>
  <path class="i-line" d="M150 262 L146 276 M228 262 L232 276" stroke-width="12" stroke-linecap="round"/>
</g>
<circle class="i-red" cx="262" cy="214" r="9"/>
</svg>`;
}
