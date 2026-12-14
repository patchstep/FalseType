# @patchstep/falsetype

## 0.3.0

### Minor Changes

- 5571974: FalseType gets a real italic with script letters, plus Condensed and Wide widths, all at 12px and all kerned. Size faces' diagonals now step evenly end to end.
- 754418e: FalseType now kerns. Pairs like AV, To, F, and P. close up by whole pixels, so kerned text stays crisp. Use `font-kerning: normal`. FalseType Mono does not kern.
- 0e588ff: Three new sizes, each drawn on its own pixel grid and shipped as its own family: FalseType Small (9px), FalseType Text (16px, 12pt) and FalseType Display (24px, 18pt, bold for headings). Each kerns the same pairs as FalseType, scaled to its grid.

## 0.2.0

### Minor Changes

- f8bb9a9: **FalseType Mono**: the same font on a 6 pixel cell, with code ligatures for `->` `=>` `==` `!=` `>=` and friends, box drawing, block elements and Braille. Both fonts gain `≠ ≤ ≥ ≈ ≡ ∞ λ`.
