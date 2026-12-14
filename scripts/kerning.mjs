// Kerning inputs for the proportional sheets, shared by `build-font.mjs` and `kern-editor.mjs`.
import { existsSync } from 'node:fs'
import { COMPOSED, EXTRA_GLYPHS } from '../glyphs/extra-glyphs.mjs'
import { faceUrl } from './faces.mjs'
import { kerningGroups } from './kerning-groups.mjs'

/** FalseType's kerning file, or a size strike's when given its id. */
export const kerningFile = (faceId) =>
  faceId ? faceUrl(faceId, '-kerning.mjs') : new URL('../glyphs/kerning.mjs', import.meta.url)

/**
 * A sheet's single characters as text bitmaps, read through `on(x, y)`, and their kerning groups.
 * Composed letters kern as their base unless `drawn` has a bitmap of their own.
 */
export const sheetGlyphs = (meta, on, drawn = EXTRA_GLYPHS) => {
  const baseOf = Object.fromEntries(
    Object.entries(COMPOSED)
      .filter(([char]) => !(char in drawn))
      .map(([char, [base]]) => [char, base]),
  )
  const glyphs = meta.glyphs
    .filter((g) => [...g.char].length === 1)
    .map((g) => ({
      char: g.char,
      width: g.width,
      rows: Array.from({ length: meta.lineHeight }, (_, y) =>
        Array.from({ length: g.width }, (_, x) => (on(g.x + x, y) ? '#' : '.')).join(''),
      ),
    }))
  const headroom = meta.baseline - meta.capHeight
  return { glyphs, groups: kerningGroups(glyphs, { headroom, baseOf }) }
}

/** A kerning file as it is on disk now, even after an earlier import; empty when there is none. */
export const loadKerning = async (file) => {
  if (!existsSync(file)) return { kerning: {}, exceptions: {} }
  const { KERNING, EXCEPTIONS } = await import(`${file.href}?${Date.now()}`)
  return { kerning: KERNING, exceptions: EXCEPTIONS }
}
