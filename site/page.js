// The real library, inlined from src/index.js by scripts/build-site.mjs.
// RegExp.escape is hidden while it loads so that `escape` below is always the
// portable implementation, shown next to the browser's own function.
const NATIVE_DESC = Object.getOwnPropertyDescriptor(RegExp, 'escape');
const NATIVE = NATIVE_DESC && typeof NATIVE_DESC.value === 'function' ? NATIVE_DESC.value : null;
delete RegExp.escape;
{{@lib}}
if (NATIVE_DESC) Object.defineProperty(RegExp, 'escape', NATIVE_DESC);

const T = {{@strings}};
const ch = (n) => String.fromCharCode(n);
const SYNTAX = '^$\\.*+?()[]{}|/';
const CONTROL = { 9: 't', 10: 'n', 11: 'v', 12: 'f', 13: 'r' };
const PUNCT = ',-=<>#&!%:;@~\'`"';
const hex = (n, w) => n.toString(16).toUpperCase().padStart(w, '0');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pretty = (s) => esc(s).replace(/\\(x[0-9a-f]{2}|u[0-9a-f]{4}|[^xu])/g, '<span class="esc">\\$1</span>');
const supportedFlags = ['', 'u', 'v'].filter((f) => { try { new RegExp('', f); return true; } catch { return false; } });

function kindOf(c, first, out, cp) {
  if (first && /[0-9A-Za-z]/.test(c)) return 'lead';
  if (SYNTAX.includes(c)) return 'syntax';
  if (CONTROL[cp]) return 'control';
  if (PUNCT.includes(c)) return 'punct';
  if (cp >= 0xd800 && cp <= 0xdfff) return 'surrogate';
  if (out !== c) return 'space';
  return 'plain';
}
const KIND_LABEL = { lead: T.kindLead, syntax: T.kindSyntax, control: T.kindControl, punct: T.kindPunct, space: T.kindSpace, surrogate: T.kindSurrogate, plain: T.kindPlain };

V.config.globals.ec = {
  hasNative: NATIVE !== null,
  flags: supportedFlags.map((value) => ({ value })),
  presets: [
    { label: '1.5$', value: '1.5$' },
    { label: 'a-z', value: 'a-z' },
    { label: 'C:\\temp\\*.txt', value: 'C:\\temp\\*.txt' },
    { label: '&& || !!', value: '&& || !!' },
    { label: 'U+2028', value: 'line' + ch(0x2028) + 'break' },
    { label: T.presetLone, value: 'half ' + ch(0xd83d) + ' cat ' + ch(0xd83d) + ch(0xdc31) },
    { label: 'tab\\tnew\\nline', value: 'tab\tnew\nline' }
  ],
  escape: (s) => escape(s),
  render: (s) => pretty(escape(s)),
  renderNative: (s) => (NATIVE ? pretty(NATIVE(s)) : ''),
  same: (s) => !NATIVE || NATIVE(s) === escape(s),
  pattern: (s, f) => '/^(?:' + escape(s) + ')$/' + f + '.test(input)',
  classPattern: (s, f) => '/^[' + escape(s) + ']+$/' + f + '.test(input)',
  literal: (s, f) => { try { return new RegExp('^(?:' + escape(s) + ')$', f).test(s); } catch { return false; } },
  inClass: (s, f) => { if (s === '') return true; try { return new RegExp('^[' + escape(s) + ']+$', f).test(s); } catch { return false; } },
  lines: (s) => Array.from({ length: Math.max(4, s.split('\n').length) }, (_, i) => i + 1),
  tokens: (s) => {
    const list = [];
    let i = 0;
    for (const c of s) {
      if (list.length >= 160) break;
      const cp = c.codePointAt(0);
      const out = i === 0 ? escape(c) : escape('_' + c).slice(1);
      const kind = kindOf(c, i === 0, out, cp);
      const visible = cp > 0x20 && !(cp >= 0x7f && cp <= 0xa0) && kind !== 'space' && kind !== 'surrogate' && kind !== 'control';
      list.push({ key: i + ':' + cp, src: visible ? c : 'U+' + hex(cp, 4), out, kind, title: 'U+' + hex(cp, 4) + ', ' + KIND_LABEL[kind] });
      i += c.length;
    }
    return list;
  },
  // Proofreader's marks: every character that escaping changes, numbered.
  notes: (s) => {
    const marks = [];
    for (const t of V.config.globals.ec.tokens(s)) {
      if (t.kind === 'plain') continue;
      marks.push({ key: t.key, n: marks.length + 1, src: t.src, out: t.out, label: KIND_LABEL[t.kind] });
      if (marks.length >= 60) break;
    }
    return marks;
  },
  // Specimen sheet: one printable ASCII character and its rule.
  spec: (cp) => {
    const c = ch(cp);
    const mid = escape('_' + c).slice(1);
    const first = escape(c);
    const kind = kindOf(c, mid === c && first !== c, mid, cp);
    return { glyph: cp === 32 ? 'SP' : c, code: 'U+' + hex(cp, 4), mid, first, kind: KIND_LABEL[kind] };
  },
  copy: (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    return Promise.resolve(fallbackCopy(text));
  }
};

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try { document.execCommand('copy'); } catch {}
  area.remove();
}

const LANGS = {{@langs}};
// After Voodoo.js has updated the DOM (it batches in a microtask).
const later = (fn) => setTimeout(fn, 0);

// Voodoo.js handlers pass the current state in and get a setter callback,
// so the keyboard logic lives here and the state stays in the island.
const focusLater = (el) => later(() => el && el.focus());

// Theme: Monsoon and the page CSS both read data-theme on <html>. The choice
// is stored under the same key the Voodoo.js theme uses, so the two agree.
const root = document.documentElement;
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => {
  const t = root.getAttribute('data-theme');
  return t ? t === 'dark' : darkQuery.matches;
};
// Voodoo.js also writes a plain light or dark colorScheme when it starts; the
// page CSS keeps "only light" and "only dark" with !important so browsers that
// force dark pages leave the chosen theme alone.
const setTheme = (dark) => {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  const scheme = dark ? 'only dark' : 'only light';
  root.style.colorScheme = scheme;
  document.querySelector('meta[name="color-scheme"]').setAttribute('content', scheme);
  try { localStorage.setItem('voodoo:theme', dark ? 'dark' : 'light'); } catch {}
  document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#0f0f0e' : '#f2ede3');
  return dark;
};

V.config.globals.ui = {
  isDark,
  toggleTheme: () => setTheme(!isDark()),
  // Language listbox: a button that opens a listbox, following the WAI-ARIA
  // listbox pattern (aria-activedescendant, arrows, Home, End, Escape).
  lbToggle(open, set) {
    set(!open, LANGS.current);
    if (!open) focusLater(document.getElementById('lang-list'));
  },
  lbChoose(i, set) {
    const lang = LANGS[i];
    try { localStorage.setItem('escapecat:lang', lang.code); } catch {}
    set(false, i);
    if (i !== LANGS.current) location.href = lang.href;
    else focusLater(document.getElementById('lang-btn'));
  },
  lbKey(e, open, active, set) {
    const n = LANGS.length;
    const k = e.key;
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') {
        e.preventDefault();
        set(true, k === 'ArrowUp' ? n - 1 : LANGS.current);
        focusLater(document.getElementById('lang-list'));
      }
      return;
    }
    if (k === 'ArrowDown') { e.preventDefault(); set(true, (active + 1) % n); }
    else if (k === 'ArrowUp') { e.preventDefault(); set(true, (active - 1 + n) % n); }
    else if (k === 'Home') { e.preventDefault(); set(true, 0); }
    else if (k === 'End') { e.preventDefault(); set(true, n - 1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); this.lbChoose(active, set); }
    else if (k === 'Escape') { e.preventDefault(); set(false, active); focusLater(document.getElementById('lang-btn')); }
    else if (k === 'Tab') { set(false, active); }
  },
  lbBlur(e, box, set) {
    if (!e.relatedTarget || !box.contains(e.relatedTarget)) set(false, LANGS.current);
  },
  // Radio group (segmented control) with a roving tabindex.
  radioKey(e, current, flags, set) {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const values = flags.map((f) => f.value);
    let i = values.indexOf(current);
    if (e.key in keys) i = (i + keys[e.key] + values.length) % values.length;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = values.length - 1;
    else return;
    e.preventDefault();
    set(values[i]);
    const group = e.currentTarget;
    later(() => group.querySelector('[aria-checked="true"]').focus());
  },
  // Specimen sheet: a grid of toggle buttons with a roving tabindex.
  gridKey(e, set) {
    const cells = [...e.currentTarget.querySelectorAll('[data-cp]')];
    const i = cells.indexOf(document.activeElement);
    if (i < 0) return;
    const top = cells[0].offsetTop;
    const cols = cells.filter((c) => c.offsetTop === top).length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    let j;
    if (step) j = Math.min(cells.length - 1, Math.max(0, i + step));
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = cells.length - 1;
    else return;
    e.preventDefault();
    set(Number(cells[j].dataset.cp));
    later(() => cells[j].focus());
  },
  // Tabs with automatic activation.
  tabKey(e, current, n, set) {
    let i = current;
    if (e.key === 'ArrowRight') i = (i + 1) % n;
    else if (e.key === 'ArrowLeft') i = (i - 1 + n) % n;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = n - 1;
    else return;
    e.preventDefault();
    set(i);
    const list = e.currentTarget;
    later(() => list.querySelector('[aria-selected="true"]').focus());
  }
};

V.start();

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Sticky header condenses once the page scrolls.
const bar = document.querySelector('.bar');
const onScroll = () => bar.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Hero window: types sample strings and shows the real escape() output.
const demo = document.getElementById('hero-demo');
if (demo) {
  const samples = ['1.5$', '(cats) && [dogs]', 'C:\\temp\\*.txt', 'a-z, A-Z', 'price: $9.99?'];
  const input = demo.querySelector('[data-in]');
  const output = demo.querySelector('[data-out]');
  const nativeBadge = document.querySelector('[data-native-badge]');
  const show = (s) => {
    input.textContent = s;
    output.innerHTML = pretty(escape(s));
    if (nativeBadge) nativeBadge.hidden = !NATIVE;
  };
  if (reduced) show(samples[1]);
  else {
    let i = 0;
    const run = () => {
      const s = samples[i++ % samples.length];
      let n = 0;
      const step = () => {
        n++;
        show(s.slice(0, n));
        if (n < s.length) setTimeout(step, 70);
        else setTimeout(run, 2200);
      };
      step();
    };
    run();
  }
}

// Number counters, started when they scroll into view.
const counters = document.querySelectorAll('[data-count]');
const count = (el) => {
  const target = Number(el.dataset.count);
  const decimals = (el.dataset.count.split('.')[1] || '').length;
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  if (reduced) { el.textContent = fmt(target); return; }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 1400);
    el.textContent = fmt(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { count(e.target); io.unobserve(e.target); }
  });
  counters.forEach((el) => io.observe(el));
} else counters.forEach(count);
