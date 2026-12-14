// The size strikes. Each is drawn in `glyphs/sizes/<id>.mjs`, which exports `METRICS`, `GLYPHS` and
// `MARKS`, and ships as its own family. Accented letters compose from `COMPOSED` in
// `glyphs/extra-glyphs.mjs`. Kerning lives in `glyphs/sizes/<id>-kerning.mjs`.
import { existsSync } from 'node:fs'

const FACES = [
  { id: 'small', family: 'FalseType Small', file: 'FalseType-Small' },
  { id: 'text', family: 'FalseType Text', file: 'FalseType-Text' },
  { id: 'display', family: 'FalseType Display', file: 'FalseType-Display', bold: true },
  { id: 'italic', family: 'FalseType', file: 'FalseType-Italic', italic: true },
  {
    id: 'condensed',
    family: 'FalseType Condensed',
    file: 'FalseType-Condensed',
    width: 'condensed',
  },
  { id: 'wide', family: 'FalseType Wide', file: 'FalseType-Wide', width: 'expanded' },
]

export const faceUrl = (id, suffix = '') =>
  new URL(`../glyphs/sizes/${id}${suffix}`, import.meta.url)

/** The faces whose drawing exists, with their module loaded. */
export const loadFaces = async () =>
  Promise.all(
    FACES.filter(({ id }) => existsSync(faceUrl(id, '.mjs'))).map(async (face) => ({
      ...face,
      ...(await import(faceUrl(face.id, '.mjs').href)),
    })),
  )
