# FalseType

<a href="https://0rwx.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://0rwx.com/static/AI-W-dark.svg">
    <img alt="AI:W" src="https://0rwx.com/static/AI-W-light.svg" height="48">
  </picture>
</a>

yet another pixel-perfect font. pun on truetype cause it's not anti-aliased.

## Use

Copy `dist/FalseType.woff2` into your site.

```css
@font-face {
  font-family: 'FalseType';
  src: url('/fonts/FalseType.woff2') format('woff2');
  font-weight: 100 900;
  font-display: block;
}

.thing {
  font-family: 'FalseType', monospace;
  font-size: 1.5rem;
  line-height: 1;
  letter-spacing: 0;
  font-kerning: normal;
  font-synthesis: none;
}
```

Sizes that stay on the pixel grid are multiples of 12px: 0.75rem, 1.5rem, 2.25rem, 3rem. Anything else blurs, and so does browser zoom other than 100%.

FalseType kerns in whole pixels, so kerned pairs stay on the grid. FalseType Mono never kerns.

`font-synthesis: none` stops the browser faking a bold or italic FalseType lacks.

### Italic, Condensed and Wide

`FalseType-Italic.woff2`, `FalseType-Condensed.woff2` and `FalseType-Wide.woff2` are the 12px font as a real italic (script `g f e k v w y z &`, exit strokes on `a d h i l m n t u`, leaning one pixel every four rows) and in two widths. Declare them under the same family so `<em>` and `font-stretch` pick them:

```css
@font-face { font-family: 'FalseType'; src: url('/fonts/FalseType-Italic.woff2') format('woff2'); font-style: italic; }
@font-face { font-family: 'FalseType'; src: url('/fonts/FalseType-Condensed.woff2') format('woff2'); font-stretch: condensed; }
@font-face { font-family: 'FalseType'; src: url('/fonts/FalseType-Wide.woff2') format('woff2'); font-stretch: expanded; }
```

Caps are 8 pixels, x-height 5, descenders 3. The em is 12 pixels with the baseline 10 down, so at `line-height: 1` the baseline lands where Arial's or Archivo's does at the same size.

### FalseType Mono

`dist/FalseType-Mono.woff2` is the same font on a 6 pixel cell: half an em per character, like a 6x12 terminal font. Load it the same way under its own family name, `'FalseType Mono'`.

It draws code ligatures for `->` `<-` `=>` `<=>` `==` `===` `!=` `!==` `>=` `<=`, each as wide as the characters it replaces. `font-variant-ligatures: none` turns them off.

Box drawing, block elements and Braille fill the whole em, so they join between lines at `line-height: 1`.

### Sizes

Each size is drawn separately on its own em, so it stays crisp at its own multiples. Load each under its own family name, the same way as FalseType.

| File | Family | Em | Crisp at | Caps, x-height |
| --- | --- | --- | --- | --- |
| `FalseType-Small.woff2` | `'FalseType Small'` | 9px | 9, 18, 27, 36px | 6, 4 |
| `FalseType.woff2` | `'FalseType'` | 12px (9pt) | 9, 18, 27, 36pt | 8, 5 |
| `FalseType-Text.woff2` | `'FalseType Text'` | 16px (12pt) | 12, 24, 36, 48, 72pt | 11, 7 |
| `FalseType-Display.woff2` | `'FalseType Display'` | 24px (18pt) | 18, 36, 54, 72pt | 16, 10 |

FalseType Display is bold, with 2 pixel strokes, for headings. Declare it with `font-weight: 700`. A point is 1⅓ pixels, so only point sizes divisible by 3 land on whole pixels; 10, 11 and 14pt blur in any bitmap font.

## Build

```sh
pnpm install
pnpm build
```

`build:sheet` turns `glyphs/extra-glyphs.mjs` plus the letters in `glyphs/sheet.png` into a sheet in code point order, then adds the redraws in `glyphs/mono-glyphs.mjs` to make `glyphs/mono-sheet.png`. It writes `glyphs/charset-preview@8x.png` and `glyphs/mono-preview@8x.png`. Each size in `glyphs/sizes/<id>.mjs` (listed in `scripts/faces.mjs`) becomes `glyphs/sizes/<id>-sheet.png` and `<id>-preview@8x.png`. `build:font` traces each sheet into `dist/`.

The build is reproducible: the same sources give the same bytes. `pnpm check` builds and fails if `dist/` or `glyphs/` changed, which CI runs on every pull request. `pnpm lint` runs Biome.

## Release

Describe each change in a changeset with `pnpm changeset`. On `main`, pending changesets open a release pull request that bumps the version and writes `CHANGELOG.md`. Merging it publishes a GitHub release with both fonts, a zip with the license, and checksums.

## Edit

- Letters: edit `glyphs/sheet.png` at 1:1, then `pnpm build`, which carries them into the mono sheet too.
- Everything else: `glyphs/extra-glyphs.mjs`. `EXTRA_GLYPHS` are bitmaps, rows top to bottom in an 11 row frame from the cap top, `#` for ink. `COMPOSED` builds accented letters from a base letter and a mark in `MARKS`. A bitmap in `EXTRA_GLYPHS` wins over a composed one. Then `pnpm build`.
- Mono: `glyphs/mono-glyphs.mjs`. `MONO_GLYPHS` redraws anything wider than 5 columns and gives narrow letters serifs, in the same frame. Every other character takes its FalseType glyph, centred in the cell. Accented letters compose from the mono base. `MONO_LIGATURES` are bitmaps as wide as their sequence. `MONO_CELLS` generates box drawing, blocks and Braille over the whole em.
- Sizes: `glyphs/sizes/<id>.mjs` exports `METRICS`, `GLYPHS` in the same bitmap format, rows from the cap top, and `MARKS`. Accented letters compose from its own marks.
- Kerning: `pnpm kern` opens an editor at http://localhost:4870 that saves to `glyphs/kerning.mjs`, or `glyphs/sizes/<id>-kerning.mjs` for a size picked in its Face menu. Glyphs whose left or right edges match pixel for pixel share a group, and accented letters join their base letter's group, so one pair kerns its whole group. Drag the right glyph or press ← →. Exceptions override single pairs. Pixels that touch show red. The size slider shows the proof and every glyph at 1 to 8 times the em. Then `pnpm build`.
- Check both previews before you commit.

## Charset

Printable ASCII, Latin-1 letters plus Œ œ Š š Ž ž Č č Ÿ, curly quotes and dashes, `€ £ ¥ ¢`, `≠ ≤ ≥ ≈ ≡ ∞ λ`, arrows, checks, stars, hearts.

FalseType Mono adds box drawing (light, heavy, double, rounded corners), block elements and shades, and all 256 Braille patterns.

## License

[OFL 1.1](LICENSE).
