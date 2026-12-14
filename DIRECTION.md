# Direction

## Purpose

FalseType is Mia's bitmap font, shipped as whole-pixel outlines so it renders crisp at multiples of 12px. It started as the Wplace canvas alphabet and is used across her projects.

## Current state

- FalseType: proportional, one weight, Latin-1 plus common symbols.
- FalseType Mono: the same drawing on a 6 pixel cell, with code ligatures, box drawing, block elements and Braille.
- FalseType kerns from `glyphs/kerning.mjs`, edited in `pnpm kern`. Mono never kerns.

## Decisions

- Mono uses a 6 pixel cell (half an em, 5 columns of ink). Seven and eight pixel cells were compared and dropped: 6 reads best and matches classic 6x12 terminal fonts.
- Mono only redraws glyphs that don't fit or need serifs; everything else comes from the proportional font, so the two stay one family.
- Code ligatures are single glyphs as wide as their sequence, under `liga`, so columns stay aligned.
- Kerning groups come from the pixels: glyphs whose edge matches pixel for pixel share a group, and accented letters take their base's. Values are set by hand in the kerning editor, in whole pixels.
