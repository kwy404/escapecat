# escapecat website: design note

Art direction: **Swiss editorial print.** The site is a single issue of a
design magazine whose subject is escaping characters. It should read like
paper: flat colour, hairline rules, a strict grid and very large type.
Nothing glows, floats or blurs.

## Type
- **Archivo** (variable, width 62 to 125, weight 100 to 900) is the only
  grotesk. Headlines use it condensed and black (width 70, weight 900) with
  tight tracking; body and UI use it at normal width.
- **Newsreader** (serif, italic) for pull quotes, the deck under headlines,
  FAQ answers and margin notes, like an editor's hand in a printed proof.
- **IBM Plex Mono** for code, escapes and tabular figures.
- **Noto Sans JP** as the Japanese fallback.

## Colour
| Token | Paper (light) | Ink (dark) |
| --- | --- | --- |
| paper | `#f2ede3` cream | `#0f0f0e` black paper |
| ink | `#141414` | `#ede7da` |
| muted ink | `#5b5750` | `#a39d90` |
| rule | ink at 100% (hairline) | ink at 100% (hairline) |
| signal red | `#e3001b` | `#ff3b2f` |

One accent only: signal red marks what escaping changes (escaped
characters, the bracket, active states, section numbers). There are no
gradients, no shadows and no rounded cards. Dark mode is the same issue
printed in light ink on black paper.

## Grid
A 12 column grid with 24 px gutters inside a 1320 px measure, with a
visible folio strip: every section opens with a full width hairline, a red
section number (01 to 08), the section name in small caps and a running
title on the right, like a magazine page head. Content snaps to columns
(headline 1 to 9, notes 10 to 12, and so on). At tablet width the grid
becomes 6 columns, on phones 4.

## Illustration
The cat is drawn as a confident ink brush figure: solid black shapes with
tapered strokes and a slight ink bleed (an SVG displacement filter), sitting
as it steps out of a red square bracket. Spot drawings in the same hand: the
cat tapping the red dot in `1.5`, curled asleep inside `[ ]` (empty
playground), walking away with a question mark tail (404). Drawings use
`currentColor` for ink and the red token, so they print correctly on both
papers.

## Hero (the cover)
A magazine cover: masthead "escapecat" set enormous across the full width,
issue line above it (No. 01, ECMAScript 2025, section 22.2.5.1), the
headline in the left nine columns, the ink cat bleeding off the right
edge. Under the masthead a **live specimen line**: a sample string set at
display size, followed by its `escape()` output with every escaped part in
red. It cycles through samples like a type specimen being reset.

## Motion
Print-like and short: rules draw from left to right, headline lines slide
up from a clipped baseline, figures count up once. No parallax, no
floating. Everything is static under `prefers-reduced-motion`.

## Signature interactions
1. **Live specimen** on the cover: the masthead sample is reset letter by
   letter and re-escaped with the real library.
2. **Typeset proof** (playground): the input is set as a manuscript, the
   output as the proof, and a margin column lists numbered proofreader's
   marks for every character that changed, in serif italic.
3. **Specimen sheet**: every printable ASCII character in a grid; select
   one to read its rule and escape in the caption. Red cells are the ones
   `RegExp.escape` rewrites.

## Controls
No native looking controls. The theme switch reads "Paper / Ink"; the
language picker, flags radio group and code tabs are text set in small
caps with a red underline for the active state.
