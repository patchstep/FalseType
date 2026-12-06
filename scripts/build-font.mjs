// Build dist/FalseType.{otf,woff2} from glyphs/sheet.png and dist/FalseType-Mono.{otf,woff2} from
// glyphs/mono-sheet.png. Run `npm run build:font`.
import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'
import sharp from 'sharp'
import wawoff2 from 'wawoff2'

// One font pixel is 100 units of a 1200 unit em: 12 pixels per em, so 12px renders 1:1, 24px 2:1,
// 36px 3:1. Caps take two thirds of the em, close to Arial and Archivo, so FalseType at a given size
// looks the size of a text face at the same size.
const UNIT = 100
// Ascent plus descent fills the em, so `line-height: 1` adds no half-leading, and the baseline sits
// ten twelfths of the way down the box. That is where Arial, Helvetica and Archivo put theirs once
// their negative half-leading is counted, so FalseType shares a baseline with them at the same size.
// Descenders reach one row below the em and marks over capitals one row above it; give clipped
// containers a clip margin.
const ASCENT = 10 * UNIT
const DESCENT = 2 * UNIT
const PANOSE_LATIN_TEXT = 2
const PANOSE_MONOSPACED = 9

/** Trace a bitmap into closed rectilinear contours by cancelling shared pixel edges. */
const trace = (on, meta, cellX, width) => {
  const edges = new Map()
  const key = (a, b) => `${a[0]},${a[1]}>${b[0]},${b[1]}`
  const add = (a, b) => {
    const back = key(b, a)
    if (edges.has(back)) edges.delete(back)
    else edges.set(key(a, b), [a, b])
  }
  for (let r = 0; r < meta.lineHeight; r++)
    for (let k = 0; k < width; k++) {
      if (!on(cellX + k, r)) continue
      const x0 = k,
        x1 = k + 1
      const y1 = meta.baseline - r,
        y0 = y1 - 1 // font y grows upward
      add([x0, y0], [x1, y0])
      add([x1, y0], [x1, y1])
      add([x1, y1], [x0, y1])
      add([x0, y1], [x0, y0])
    }
  const byStart = new Map()
  for (const [a, b] of edges.values()) {
    const k = `${a[0]},${a[1]}`
    if (!byStart.has(k)) byStart.set(k, [])
    byStart.get(k).push(b)
  }
  const contours = []
  const used = new Set()
  for (const [k, [a, b]] of edges) {
    if (used.has(k)) continue
    const loop = [a]
    let cur = b
    used.add(k)
    while (cur[0] !== a[0] || cur[1] !== a[1]) {
      loop.push(cur)
      const nexts = byStart.get(`${cur[0]},${cur[1]}`)
      const next = nexts.find((n) => !used.has(key(cur, n)))
      used.add(key(cur, next))
      cur = next
    }
    contours.push(loop)
  }
  return contours
}

/** PostScript names: letters as themselves, everything else by code point, ligatures joined by `_`. */
const glyphName = (sequence) => {
  const parts = [...sequence].map((c) =>
    /^[A-Za-z]$/.test(c) ? c : `uni${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`,
  )
  return parts.length === 1 ? parts[0] : `${parts.join('_')}.liga`
}

// FalseType's first commit, in Unix seconds. Fonts carry it as their created and modified dates, so a build of the same
// sources gives the same bytes and CI can check `dist/` against them.
const CREATED = Date.parse('2026-09-20T00:37:54Z') / 1000

/**
 * Patch what opentype.js cannot set: `head.modified`, which it stamps with the build time, and
 * `post.isFixedPitch`, which it always writes as 0 (macOS and Windows list a font as monospaced by
 * it). Then redo the checksums.
 */
const patchTables = (otf, { fixedPitch }) => {
  const view = new DataView(otf.buffer, otf.byteOffset, otf.byteLength)
  const sum = (offset, length) => {
    let total = 0
    for (let i = 0; i < length; i += 4) total = (total + view.getUint32(offset + i)) >>> 0
    return total
  }
  const tables = new Map()
  for (let i = 0; i < view.getUint16(4); i++) {
    const entry = 12 + i * 16
    tables.set(otf.toString('latin1', entry, entry + 4), {
      entry,
      offset: view.getUint32(entry + 8),
      length: view.getUint32(entry + 12),
    })
  }
  const checksum = (table) =>
    view.setUint32(table.entry + 4, sum(table.offset, Math.ceil(table.length / 4) * 4))

  const post = tables.get('post')
  view.setUint32(post.offset + 12, fixedPitch ? 1 : 0)
  checksum(post)

  // head: checkSumAdjustment at 8, created at 20, modified at 28, each date a 64-bit count.
  const head = tables.get('head')
  view.setBigUint64(head.offset + 28, view.getBigUint64(head.offset + 20))
  view.setUint32(head.offset + 8, 0)
  checksum(head)
  view.setUint32(head.offset + 8, (0xb1b0afba - sum(0, otf.length)) >>> 0)
  return otf
}

const build = async ({ sheet, familyName, file, mono }) => {
  const meta = JSON.parse(readFileSync(new URL(`../glyphs/${sheet}.json`, import.meta.url), 'utf8'))
  const { data, info } = await sharp(new URL(`../glyphs/${sheet}.png`, import.meta.url).pathname)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const on = (x, y) => data[(y * info.width + x) * 4 + 3] > 0

  const glyphs = [
    new opentype.Glyph({
      name: '.notdef',
      unicode: 0,
      advanceWidth: 6 * UNIT,
      path: new opentype.Path(),
    }),
  ]
  for (const g of meta.glyphs) {
    const path = new opentype.Path()
    for (const loop of trace(on, meta, g.x, g.width)) {
      // Pixel squares came out counter-clockwise; TrueType outers are clockwise, so walk them backwards.
      const pts = [...loop].reverse()
      path.moveTo(pts[0][0] * UNIT, pts[0][1] * UNIT)
      for (const p of pts.slice(1)) path.lineTo(p[0] * UNIT, p[1] * UNIT)
      path.close()
    }
    const single = [...g.char].length === 1
    glyphs.push(
      new opentype.Glyph({
        name: glyphName(g.char),
        unicode: single ? g.char.codePointAt(0) : undefined,
        advanceWidth: (g.width + meta.spacing) * UNIT,
        path,
      }),
    )
  }

  const font = new opentype.Font({
    familyName,
    styleName: 'Regular',
    unitsPerEm: 12 * UNIT,
    createdTimestamp: CREATED,
    ascender: ASCENT,
    descender: -DESCENT,
    glyphs,
    // Browsers disagree on which table to read. Chrome on macOS takes usWinAscent/usWinDescent, which
    // opentype.js would otherwise fill from the glyph extents, so set every table to the same numbers
    // and raise USE_TYPO_METRICS so the typo pair wins where that flag is honoured.
    tables: {
      os2: {
        usWinAscent: ASCENT,
        usWinDescent: DESCENT,
        fsSelection: 64 | 128,
        ...(mono && { bFamilyType: PANOSE_LATIN_TEXT, bProportion: PANOSE_MONOSPACED }),
      },
    },
  })
  // Ligature glyphs follow the single characters; their sheet key is the sequence they replace.
  const index = new Map(meta.glyphs.map((g, i) => [g.char, i + 1]))
  for (const g of meta.glyphs.filter((g) => [...g.char].length > 1))
    font.substitution.addLigature('liga', {
      sub: [...g.char].map((c) => index.get(c)),
      by: index.get(g.char),
    })

  const otf = Buffer.from(font.toArrayBuffer())
  patchTables(otf, { fixedPitch: mono })
  writeFileSync(new URL(`../dist/${file}.otf`, import.meta.url), otf)
  writeFileSync(
    new URL(`../dist/${file}.woff2`, import.meta.url),
    Buffer.from(await wawoff2.compress(otf)),
  )
  console.log(file, 'glyphs', glyphs.length, 'otf bytes', otf.length)
}

await build({ sheet: 'sheet', familyName: 'FalseType', file: 'FalseType', mono: false })
await build({
  sheet: 'mono-sheet',
  familyName: 'FalseType Mono',
  file: 'FalseType-Mono',
  mono: true,
})
