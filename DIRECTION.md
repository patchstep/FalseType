# Direction

## Purpose

FalseType is Mia's bitmap font, shipped as whole-pixel outlines so it renders crisp at multiples of 12px. It started as the Wplace canvas alphabet and is used across her projects.

## Current state

- FalseType: proportional, one weight, Latin-1 plus common symbols.
- FalseType Mono: the same drawing on a 6 pixel cell, with code ligatures, box drawing, block elements and Braille.
- Sizes, each its own family: Small 9px, FalseType 12px, Text 16px (12pt), Display 24px bold (18pt). Full Latin-1 charset in each.
- FalseType Italic (script forms), Condensed and Wide at 12px, in the FalseType family through `font-style` and `font-stretch`.
- FalseType kerns from `glyphs/kerning.mjs`, edited in `pnpm kern`. Mono never kerns.

## Decisions

- Mono uses a 6 pixel cell (half an em, 5 columns of ink). Seven and eight pixel cells were compared and dropped: 6 reads best and matches classic 6x12 terminal fonts.
- Mono only redraws glyphs that don't fit or need serifs; everything else comes from the proportional font, so the two stay one family.
- Code ligatures are single glyphs as wide as their sequence, under `liga`, so columns stay aligned.
- Kerning groups come from the pixels: glyphs whose edge matches pixel for pixel share a group, and accented letters take their base's. Values are set by hand in the kerning editor, in whole pixels.
- Sizes are separate hand drawings on their own em, not scaled copies, and each ships as its own family. Ems were chosen so their multiples land on common point sizes: 16px covers 12, 24, 36, 48 and 72pt. Point sizes not divisible by 3 cannot be crisp.
- Display is bold (2px strokes) for headings. A thin 18px Display and a 10px Small were drawn and dropped.
- A connected diagonal is drawn only when every step has the same run length from end to end, and each step moves 1px along at least one axis (1 across 2 down, or 2 across 1 down; never 2×2 staircases). Any slope is fine. Where it can't be smooth, the shape is drawn another way (straight stems, a rounded join, a break).
