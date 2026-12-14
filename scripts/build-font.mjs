// Build dist/FalseType.{otf,woff2} from glyphs/sheet.png and dist/FalseType-Mono.{otf,woff2} from
// glyphs/mono-sheet.png. Run `npm run build:font`.
import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'
import sharp from 'sharp'
import wawoff2 from 'wawoff2'
import { EXTRA_GLYPHS } from '../glyphs/extra-glyphs.mjs'
import { loadFaces } from './faces.mjs'
import { kerningFile, loadKerning, sheetGlyphs } from './kerning.mjs'
import { kerningLookup } from './kerning-groups.mjs'

// One font pixel is 100 units of a 1200 unit em: 12 pixels per em, so 12px renders 1:1, 24px 2:1,
// 36px 3:1. Caps take two thirds of the em, close to Arial and Archivo, so FalseType at a given size
// looks the size of a text face at the same size.
const UNIT = 100
// Ascent plus descent fills the em, so `line-height: 1` adds no half-leading, and the baseline sits
// ten twelfths of the way down the box. That is where Arial, Helvetica and Archivo put theirs once
// their negative half-leading is counted, so FalseType shares a baseline with them at the same size.
// Descenders reach one row below the em and marks over capitals one row above it; give clipped
// containers a clip margin.
const REGULAR_METRICS = { em: 12, ascent: 10, descent: 2 }
const PANOSE_LATIN_TEXT = 2
const PANOSE_MONOSPACED = 9
const BOLD_WEIGHT = 700
const FS_ITALIC = 1
const FS_BOLD = 32
// Italics lean one pixel every four rows.
const ITALIC_ANGLE = (Math.atan(1 / 4) * 180) / Math.PI
// OS/2 usWidthClass: 3 is condensed (75%), 5 normal, 7 expanded (125%).
const WIDTH_CLASS = { condensed: 3, normal: 5, expanded: 7 }
const FS_REGULAR = 64
const FS_USE_TYPO_METRICS = 128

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
const patchTables = (otf, { fixedPitch, bold, italic }) => {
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
  // italicAngle at 4, a 16.16 fixed number of degrees, negative leaning right.
  if (italic) view.setInt32(post.offset + 4, Math.round(-ITALIC_ANGLE * 0x10000))
  view.setUint32(post.offset + 12, fixedPitch ? 1 : 0)
  checksum(post)

  // head: checkSumAdjustment at 8, created at 20, modified at 28, each date a 64-bit count.
  const head = tables.get('head')
  view.setBigUint64(head.offset + 28, view.getBigUint64(head.offset + 20))
  // macStyle at 44: bit 0 is bold, bit 1 italic.
  const macStyle = (bold ? 1 : 0) | (italic ? 2 : 0)
  view.setUint16(head.offset + 44, view.getUint16(head.offset + 44) | macStyle)
  view.setUint32(head.offset + 8, 0)
  checksum(head)
  view.setUint32(head.offset + 8, (0xb1b0afba - sum(0, otf.length)) >>> 0)
  return otf
}

const u16 = (...values) => {
  const bytes = Buffer.alloc(values.length * 2)
  values.forEach((value, i) => {
    bytes.writeUInt16BE(value & 0xffff, i * 2)
  })
  return bytes
}
const pad4 = (bytes) => Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)])
const MAX_OFFSET = 0xffff
const VALUE_X_ADVANCE = 0x0004

/** A PairPos format 1 subtable: each first glyph's pairs, as `[firstGid, [[secondGid, xAdvance]]]`. */
const pairPos = (entries) => {
  const head = 10 + 2 * entries.length
  const coverage = u16(1, entries.length, ...entries.map(([first]) => first))
  const sets = entries.map(([, pairs]) => u16(pairs.length, ...pairs.flat()))
  let offset = head + coverage.length
  const setOffsets = sets.map((set) => {
    const at = offset
    offset += set.length
    return at
  })
  return Buffer.concat([
    u16(1, head, VALUE_X_ADVANCE, 0, entries.length, ...setOffsets),
    coverage,
    ...sets,
  ])
}

/**
 * A GPOS table with one `kern` lookup for the DFLT and latn scripts, from pairs as
 * `[firstGid, [[secondGid, xAdvance]]]` sorted by glyph id. opentype.js cannot write GPOS.
 */
const gposKern = (entries) => {
  // Split into subtables that keep their 16-bit offsets in range.
  const subtables = []
  let chunk = []
  for (const entry of entries) {
    if (chunk.length && pairPos([...chunk, entry]).length > MAX_OFFSET) {
      subtables.push(pairPos(chunk))
      chunk = []
    }
    chunk.push(entry)
  }
  if (chunk.length) subtables.push(pairPos(chunk))

  let offset = 6 + 2 * subtables.length
  const subtableOffsets = subtables.map((subtable) => {
    const at = offset
    offset += subtable.length
    return at
  })
  if (offset > MAX_OFFSET) throw new Error('Kerning lookup is too large for 16-bit offsets')
  const lookup = Buffer.concat([u16(2, 0, subtables.length, ...subtableOffsets), ...subtables])

  // One script table with a default LangSys that turns on feature 0, shared by both scripts.
  const langSys = u16(0, 0xffff, 1, 0)
  const script = Buffer.concat([u16(4, 0), langSys])
  const scriptList = Buffer.concat([
    u16(2),
    Buffer.from('DFLT'),
    u16(14),
    Buffer.from('latn'),
    u16(14),
    script,
  ])
  const featureList = Buffer.concat([u16(1), Buffer.from('kern'), u16(8), u16(0, 1, 0)])
  const lookupList = Buffer.concat([u16(1, 4), lookup])
  const header = 10
  return Buffer.concat([
    u16(1, 0, header, header + scriptList.length, header + scriptList.length + featureList.length),
    scriptList,
    featureList,
    lookupList,
  ])
}

/** Insert a table into an sfnt, keeping the directory sorted by tag. */
const addTable = (otf, tag, data) => {
  const view = new DataView(otf.buffer, otf.byteOffset, otf.byteLength)
  const tables = Array.from({ length: view.getUint16(4) }, (_, i) => {
    const entry = 12 + i * 16
    const offset = view.getUint32(entry + 8)
    const length = view.getUint32(entry + 12)
    return {
      tag: otf.toString('latin1', entry, entry + 4),
      checksum: view.getUint32(entry + 4),
      data: otf.subarray(offset, offset + length),
    }
  })
  const padded = pad4(data)
  let checksum = 0
  for (let i = 0; i < padded.length; i += 4) checksum = (checksum + padded.readUInt32BE(i)) >>> 0
  tables.push({ tag, checksum, data })
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1))

  const count = tables.length
  const entrySelector = Math.floor(Math.log2(count))
  const searchRange = 2 ** entrySelector * 16
  const header = Buffer.alloc(12 + count * 16)
  otf.copy(header, 0, 0, 4)
  header.writeUInt16BE(count, 4)
  header.writeUInt16BE(searchRange, 6)
  header.writeUInt16BE(entrySelector, 8)
  header.writeUInt16BE(count * 16 - searchRange, 10)
  let offset = header.length
  tables.forEach((table, i) => {
    const entry = 12 + i * 16
    header.write(table.tag, entry, 'latin1')
    header.writeUInt32BE(table.checksum, entry + 4)
    header.writeUInt32BE(offset, entry + 8)
    header.writeUInt32BE(table.data.length, entry + 12)
    offset += pad4(table.data).length
  })
  return Buffer.concat([header, ...tables.map((table) => pad4(table.data))])
}

/** Every pair the kerning file moves, by glyph id, in font units. */
const kernPairs = async (meta, on, glyphId, kerning) => {
  const { glyphs, groups } = sheetGlyphs(meta, on, kerning.drawn)
  const lookup = kerningLookup(await loadKerning(kerning.file), groups)
  return glyphs
    .map((a) => [
      glyphId.get(a.char),
      glyphs
        .map((b) => [glyphId.get(b.char), lookup(a.char, b.char) * UNIT])
        .filter(([, value]) => value !== 0)
        .sort(([x], [y]) => x - y),
    ])
    .filter(([, pairs]) => pairs.length)
    .sort(([x], [y]) => x - y)
}

const build = async ({
  sheet,
  familyName,
  file,
  mono = false,
  bold = false,
  italic = false,
  width = 'normal',
  metrics = REGULAR_METRICS,
  kerning,
}) => {
  const ascent = metrics.ascent * UNIT
  const descent = metrics.descent * UNIT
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
    styleName: bold ? 'Bold' : italic ? 'Italic' : 'Regular',
    unitsPerEm: metrics.em * UNIT,
    createdTimestamp: CREATED,
    ascender: ascent,
    descender: -descent,
    ...(bold && { weightClass: BOLD_WEIGHT }),
    glyphs,
    // Browsers disagree on which table to read. Chrome on macOS takes usWinAscent/usWinDescent, which
    // opentype.js would otherwise fill from the glyph extents, so set every table to the same numbers
    // and raise USE_TYPO_METRICS so the typo pair wins where that flag is honoured.
    tables: {
      os2: {
        usWinAscent: ascent,
        usWinDescent: descent,
        fsSelection:
          (bold ? FS_BOLD : 0) |
          (italic ? FS_ITALIC : 0) |
          (bold || italic ? 0 : FS_REGULAR) |
          FS_USE_TYPO_METRICS,
        usWidthClass: WIDTH_CLASS[width],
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

  let otf = Buffer.from(font.toArrayBuffer())
  // Mono never kerns (no `kerning`): its columns stay aligned.
  const pairs = kerning ? await kernPairs(meta, on, index, kerning) : []
  if (pairs.length) otf = addTable(otf, 'GPOS', gposKern(pairs))
  patchTables(otf, { fixedPitch: mono, bold, italic })
  writeFileSync(new URL(`../dist/${file}.otf`, import.meta.url), otf)
  writeFileSync(
    new URL(`../dist/${file}.woff2`, import.meta.url),
    Buffer.from(await wawoff2.compress(otf)),
  )
  console.log(file, 'glyphs', glyphs.length, 'otf bytes', otf.length)
}

await build({
  sheet: 'sheet',
  familyName: 'FalseType',
  file: 'FalseType',
  kerning: { file: kerningFile(), drawn: EXTRA_GLYPHS },
})
await build({
  sheet: 'mono-sheet',
  familyName: 'FalseType Mono',
  file: 'FalseType-Mono',
  mono: true,
})
for (const face of await loadFaces())
  await build({
    sheet: `sizes/${face.id}-sheet`,
    familyName: face.family,
    file: face.file,
    bold: face.bold,
    italic: face.italic,
    width: face.width,
    metrics: face.METRICS,
    kerning: { file: kerningFile(face.id), drawn: face.GLYPHS },
  })
