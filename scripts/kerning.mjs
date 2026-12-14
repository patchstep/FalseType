// Kerning inputs for the proportional sheet, shared by `build-font.mjs` and `kern-editor.mjs`.
import { COMPOSED, EXTRA_GLYPHS } from '../glyphs/extra-glyphs.mjs'
import { kerningGroups } from './kerning-groups.mjs'

const CAP_ROWS = 8
export const KERNING_FILE = new URL('../glyphs/kerning.mjs', import.meta.url)

// Composed letters kern as their base, unless a bitmap in EXTRA_GLYPHS replaced them.
const baseOf = Object.fromEntries(
  Object.entries(COMPOSED)
    .filter(([char]) => !(char in EXTRA_GLYPHS))
    .map(([char, [base]]) => [char, base]),
)

/** The sheet's single characters as text bitmaps, read through `on(x, y)`, and their kerning groups. */
export const sheetGlyphs = (meta, on) => {
  const glyphs = meta.glyphs
    .filter((g) => [...g.char].length === 1)
    .map((g) => ({
      char: g.char,
      width: g.width,
      rows: Array.from({ length: meta.lineHeight }, (_, y) =>
        Array.from({ length: g.width }, (_, x) => (on(g.x + x, y) ? '#' : '.')).join(''),
      ),
    }))
  return { glyphs, groups: kerningGroups(glyphs, { headroom: meta.baseline - CAP_ROWS, baseOf }) }
}

/** `glyphs/kerning.mjs` as it is on disk now, even after an earlier import. */
export const loadKerning = async () => {
  const { KERNING, EXCEPTIONS } = await import(`${KERNING_FILE.href}?${Date.now()}`)
  return { kerning: KERNING, exceptions: EXCEPTIONS }
}
