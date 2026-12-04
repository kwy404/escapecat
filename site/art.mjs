// Hand written SVG illustrations for the website. Every function returns an
// SVG string. Gradient ids are prefixed so several drawings can share a page.
// Theme dependent colors use CSS classes (ill-*) defined in the page CSS, so
// the drawings follow the light and dark themes.

/** Shared gradients for the cat and the bracket. */
function defs(p) {
  return `<defs>
    <linearGradient id="${p}fur" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#ffa572"/><stop offset=".55" stop-color="#ff7a45"/><stop offset="1" stop-color="#e2541f"/>
    </linearGradient>
    <radialGradient id="${p}head" cx=".38" cy=".3" r=".8">
      <stop offset="0" stop-color="#ffb488"/><stop offset=".6" stop-color="#ff7d48"/><stop offset="1" stop-color="#e9592a"/>
    </radialGradient>
    <linearGradient id="${p}belly" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff1e6"/><stop offset="1" stop-color="#ffd2b5"/>
    </linearGradient>
    <linearGradient id="${p}ear" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff9fb4"/><stop offset="1" stop-color="#ffc9b0"/>
    </linearGradient>
    <linearGradient id="${p}tail" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#e2541f"/><stop offset=".8" stop-color="#ff8a55"/><stop offset="1" stop-color="#ffc39e"/>
    </linearGradient>
    <linearGradient id="${p}br" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5eead4"/><stop offset=".5" stop-color="#14b8a6"/><stop offset="1" stop-color="#0d7f73"/>
    </linearGradient>
    <linearGradient id="${p}brside" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#0a4f4a"/>
    </linearGradient>
    <linearGradient id="${p}tag" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe29a"/><stop offset="1" stop-color="#f6b93b"/>
    </linearGradient>
    <radialGradient id="${p}glass" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".5" stop-color="#bff3ff" stop-opacity=".25"/><stop offset="1" stop-color="#7dd3fc" stop-opacity=".15"/>
    </radialGradient>
  </defs>`;
}

/**
 * A cat head centered on (0, 0), about 130 units wide. `mood` changes the
 * eyes: "open", "wink" or "sleep".
 */
function head(p, mood = 'open') {
  const eyes = {
    open: `<ellipse cx="-23" cy="2" rx="11" ry="13.5" class="ill-eye"/><ellipse cx="23" cy="2" rx="11" ry="13.5" class="ill-eye"/>
      <ellipse cx="-23" cy="4" rx="5" ry="9" fill="#2b1f4a"/><ellipse cx="23" cy="4" rx="5" ry="9" fill="#2b1f4a"/>
      <circle cx="-19" cy="-3" r="4" fill="#fff"/><circle cx="27" cy="-3" r="4" fill="#fff"/>
      <circle cx="-26" cy="8" r="1.8" fill="#fff" opacity=".8"/><circle cx="20" cy="8" r="1.8" fill="#fff" opacity=".8"/>`,
    wink: `<ellipse cx="-23" cy="2" rx="11" ry="13.5" class="ill-eye"/><ellipse cx="-23" cy="4" rx="5" ry="9" fill="#2b1f4a"/>
      <circle cx="-19" cy="-3" r="4" fill="#fff"/><circle cx="-26" cy="8" r="1.8" fill="#fff" opacity=".8"/>
      <path d="M12 4 Q23 -5 34 4" fill="none" stroke="#2b1f4a" stroke-width="4" stroke-linecap="round"/>`,
    sleep: `<path d="M-34 4 Q-23 12 -12 4" fill="none" stroke="#2b1f4a" stroke-width="4" stroke-linecap="round"/>
      <path d="M12 4 Q23 12 34 4" fill="none" stroke="#2b1f4a" stroke-width="4" stroke-linecap="round"/>`
  }[mood];
  return `<g>
    <path d="M-58 -10 L-62 -72 Q-60 -78 -54 -74 L-18 -44 Z" fill="url(#${p}head)"/>
    <path d="M58 -10 L62 -72 Q60 -78 54 -74 L18 -44 Z" fill="url(#${p}head)"/>
    <path d="M-50 -22 L-53 -62 L-26 -42 Z" fill="url(#${p}ear)"/>
    <path d="M50 -22 L53 -62 L26 -42 Z" fill="url(#${p}ear)"/>
    <ellipse cx="0" cy="0" rx="64" ry="52" fill="url(#${p}head)"/>
    <ellipse cx="-22" cy="-30" rx="24" ry="9" fill="#fff" opacity=".22" transform="rotate(-18 -22 -30)"/>
    <path d="M-8 -48 q2 10 0 16 M0 -50 q2 11 0 18 M8 -48 q2 10 0 16" stroke="#e2541f" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".7"/>
    <ellipse cx="0" cy="26" rx="30" ry="18" fill="url(#${p}belly)" opacity=".9"/>
    ${eyes}
    <ellipse cx="-40" cy="20" rx="10" ry="6" fill="#ff6f91" opacity=".35"/>
    <ellipse cx="40" cy="20" rx="10" ry="6" fill="#ff6f91" opacity=".35"/>
    <path d="M-6 16 Q0 13 6 16 Q3 22 0 23 Q-3 22 -6 16 Z" fill="#ff6f91"/>
    <path d="M0 23 Q-5 30 -11 27 M0 23 Q6 31 13 26" fill="none" stroke="#2b1f4a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-30 22 L-70 14 M-30 27 L-68 30 M30 22 L70 14 M30 27 L68 30" class="ill-whisker" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

/** The 3D-ish opening bracket. Origin top left, about 90 by 250 units. */
function bracket(p) {
  const face = 'M0 0 H84 V40 H42 V210 H84 V250 H0 Z';
  return `<g>
    <path d="${face}" fill="url(#${p}brside)" transform="translate(12 -10)"/>
    <path d="${face}" fill="url(#${p}br)"/>
    <path d="M4 4 H80" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    <path d="M4 6 V244" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

/** Hero mascot: a cat sliding out of a bracket, collar tag with a backslash. */
export function mascot(p = 'm') {
  return `<svg class="art mascot" viewBox="0 0 340 320" role="img" aria-label="The escapecat mascot, a ginger cat slipping out of a square bracket">
  ${defs(p)}
  <ellipse cx="175" cy="300" rx="128" ry="13" class="ill-shadow"/>
  <g transform="translate(28 40)">${bracket(p)}</g>
  <path class="tail" d="M262 286 C318 280 330 220 300 196 C288 186 276 196 284 206" fill="none" stroke="url(#${p}tail)" stroke-width="20" stroke-linecap="round"/>
  <path d="M118 296 C108 226 128 168 186 160 C246 152 284 200 284 252 C284 276 278 290 268 296 Z" fill="url(#${p}fur)"/>
  <path d="M150 290 C146 246 160 210 192 206 C226 204 240 240 236 290 Z" fill="url(#${p}belly)"/>
  <path d="M138 190 C150 178 170 172 186 172" stroke="#fff" stroke-opacity=".25" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M248 214 q10 8 12 22 M256 236 q8 8 8 20" stroke="#e2541f" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>
  <g transform="translate(28 40)"><path d="M0 210 H84 V250 H0 Z" fill="url(#${p}br)"/><path d="M4 214 H80" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/></g>
  <ellipse cx="128" cy="250" rx="20" ry="11" fill="#ffb385"/>
  <path d="M118 250 v-5 M128 248 v-6 M138 250 v-5" stroke="#e2541f" stroke-width="2" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="176" cy="294" rx="22" ry="10" fill="#ffc4a0"/><ellipse cx="222" cy="294" rx="22" ry="10" fill="#ffc4a0"/>
  <path d="M138 176 Q190 196 240 172" fill="none" stroke="#14b8a6" stroke-width="9" stroke-linecap="round"/>
  <g class="tag"><circle cx="190" cy="196" r="13" fill="url(#${p}tag)" stroke="#d98a12" stroke-width="1.5"/><text x="190" y="202" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="17" font-weight="700" fill="#7a4a00">\\</text></g>
  <g class="head" transform="translate(190 112)">${head(p, 'open')}</g>
</svg>`;
}

/** Small cat face used for the logo mark, readable at 28 px. */
export function mark(p = 'k') {
  return `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${defs(p)}
  <rect x="3" y="3" width="58" height="58" rx="16" fill="url(#${p}br)"/>
  <rect x="3" y="3" width="58" height="58" rx="16" fill="none" stroke="#fff" stroke-opacity=".35"/>
  <path d="M14 14 H24 V18 H18 V46 H24 V50 H14 Z" fill="#0a4f4a" opacity=".55"/>
  <g transform="translate(36 38) scale(.3)">${head(p, 'open')}</g>
</svg>`;
}

/** Cat with a magnifier inspecting a pattern string (why section). */
export function inspect(p = 'i') {
  return `<svg class="art" viewBox="0 0 360 260" role="img" aria-label="The cat inspects a pattern through a magnifier and finds an unescaped dot">
  ${defs(p)}
  <ellipse cx="180" cy="246" rx="150" ry="10" class="ill-shadow"/>
  <rect x="20" y="150" width="320" height="64" rx="18" class="ill-card"/>
  <text x="44" y="192" font-family="JetBrains Mono, ui-monospace, monospace" font-size="26" class="ill-text">new RegExp('1</text>
  <text x="232" y="192" font-family="JetBrains Mono, ui-monospace, monospace" font-size="26" fill="#ff5a5a" font-weight="700">.</text>
  <text x="248" y="192" font-family="JetBrains Mono, ui-monospace, monospace" font-size="26" class="ill-text">5')</text>
  <path d="M226 206 q10 8 20 0" stroke="#ff5a5a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g transform="translate(110 92) scale(.82)">${head(p, 'wink')}</g>
  <g transform="translate(236 150)">
    <path d="M-34 -36 L-80 -86" stroke="#7a4a2a" stroke-width="12" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="40" fill="url(#${p}glass)" stroke="#f6b93b" stroke-width="7"/>
    <path d="M-22 -16 a26 26 0 0 1 20 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
  </g>
  <ellipse cx="150" cy="70" rx="14" ry="10" fill="#ffc4a0" transform="rotate(-30 150 70)"/>
  <g class="spark"><path d="M318 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" fill="#ffd27a"/></g>
  <g class="spark s2"><path d="M40 60 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" fill="#5eead4"/></g>
</svg>`;
}

/** Cat leaping from one bracket to the other (closing call to action). */
export function leap(p = 'l') {
  return `<svg class="art" viewBox="0 0 420 240" role="img" aria-label="The cat leaps out of one bracket toward the other">
  ${defs(p)}
  <ellipse cx="210" cy="228" rx="180" ry="9" class="ill-shadow"/>
  <g transform="translate(20 40) scale(.72)">${bracket(p)}</g>
  <g transform="translate(400 40) scale(-.72 .72)">${bracket(p)}</g>
  <path d="M110 150 C150 70 270 70 310 150" fill="none" class="ill-dash" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
  <g class="leaper" transform="translate(210 96) rotate(-8)">
    <path d="M-70 10 C-96 4 -110 -20 -104 -40" fill="none" stroke="url(#${p}tail)" stroke-width="14" stroke-linecap="round"/>
    <path d="M-74 0 C-60 -34 40 -40 66 -6 C72 4 64 24 40 26 L-50 28 C-70 28 -80 16 -74 0 Z" fill="url(#${p}fur)"/>
    <path d="M-40 26 L-62 52 M-20 26 L-30 54 M30 22 L50 48 M44 18 L72 36" stroke="#ff8a55" stroke-width="12" stroke-linecap="round"/>
    <g transform="translate(78 -26) scale(.55)">${head(p, 'open')}</g>
  </g>
  <path d="M36 110 h30 M30 126 h24 M40 142 h20" class="ill-dash" stroke-width="4" stroke-linecap="round"/>
</svg>`;
}

/** Sleeping cat curled on a bracket (empty states). */
export function sleepy(p = 's') {
  return `<svg class="art sleepy" viewBox="0 0 240 140" role="img" aria-label="A cat asleep on a bracket">
  ${defs(p)}
  <ellipse cx="120" cy="130" rx="100" ry="7" class="ill-shadow"/>
  <rect x="30" y="98" width="180" height="24" rx="8" fill="url(#${p}br)"/>
  <path d="M36 102 H204" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 98 C56 54 120 40 160 56 C190 68 196 92 186 98 Z" fill="url(#${p}fur)"/>
  <path d="M186 96 C206 92 214 76 200 70" fill="none" stroke="url(#${p}tail)" stroke-width="12" stroke-linecap="round"/>
  <g transform="translate(82 78) scale(.42)">${head(p, 'sleep')}</g>
  <text x="128" y="40" font-family="Bricolage Grotesque, ui-sans-serif, sans-serif" font-size="18" font-weight="800" class="ill-z">z</text>
  <text x="146" y="24" font-family="Bricolage Grotesque, ui-sans-serif, sans-serif" font-size="13" font-weight="800" class="ill-z">z</text>
</svg>`;
}

/** Cat peeking over a bracket with a question bubble (404). */
export function peek(p = 'q') {
  return `<svg class="art" viewBox="0 0 300 220" role="img" aria-label="The cat peeks over a bracket, puzzled">
  ${defs(p)}
  <g transform="translate(150 110)">${head(p, 'open')}</g>
  <rect x="40" y="150" width="220" height="40" rx="12" fill="url(#${p}br)"/>
  <path d="M46 156 H254" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="112" cy="152" rx="20" ry="11" fill="#ffc4a0"/><ellipse cx="188" cy="152" rx="20" ry="11" fill="#ffc4a0"/>
  <g transform="translate(242 30)"><rect x="-26" y="-22" width="52" height="44" rx="14" class="ill-card"/><path d="M-6 22 l-8 12 l16 -12 Z" class="ill-card-fill"/>
  <text x="0" y="10" text-anchor="middle" font-family="Bricolage Grotesque, ui-sans-serif, sans-serif" font-size="30" font-weight="800" fill="#ff7a45">?</text></g>
</svg>`;
}

/** A small parcel with a paw print and a size tag (bento: tiny). */
export function parcel(p = 'b') {
  return `<svg class="art" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
  ${defs(p)}
  <ellipse cx="80" cy="112" rx="56" ry="6" class="ill-shadow"/>
  <path d="M30 44 L80 26 L130 44 L80 62 Z" fill="#ffd9a8"/>
  <path d="M30 44 V92 L80 110 V62 Z" fill="#f3b36b"/>
  <path d="M130 44 V92 L80 110 V62 Z" fill="#e39a4e"/>
  <path d="M55 35 L105 53 V66" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none"/>
  <g fill="#c06a28" opacity=".75" transform="translate(52 80) skewY(20)"><circle cx="0" cy="0" r="6"/><circle cx="-7" cy="-9" r="3"/><circle cx="0" cy="-12" r="3"/><circle cx="7" cy="-9" r="3"/></g>
  <g transform="translate(118 30) rotate(12)"><rect x="-22" y="-12" width="44" height="24" rx="7" fill="url(#${p}br)"/><text x="0" y="5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" font-weight="700" fill="#fff">1 KB</text></g>
</svg>`;
}
