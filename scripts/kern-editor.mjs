// Serve the kerning editor on http://localhost:4870 and save its edits to each face's kerning file:
// `glyphs/kerning.mjs` for FalseType, `glyphs/sizes/<id>-kerning.mjs` for a size strike.
// Run `pnpm kern` after `pnpm build:sheet`. Set PORT to use another port.
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import sharp from 'sharp'
import { EXTRA_GLYPHS } from '../glyphs/extra-glyphs.mjs'
import { loadFaces } from './faces.mjs'
import { kerningFile, loadKerning, sheetGlyphs } from './kerning.mjs'

const PORT = Number(process.env.PORT ?? 4870)
const here = (file) => new URL(file, import.meta.url)

// Every face that kerns: FalseType, then the size strikes that are drawn.
const faces = [
  { id: 'regular', family: 'FalseType', sheet: 'sheet', em: 12, drawn: EXTRA_GLYPHS },
  ...(await loadFaces()).map((face) => ({
    id: face.id,
    family: face.family,
    sheet: `sizes/${face.id}-sheet`,
    em: face.METRICS.em,
    drawn: face.GLYPHS,
  })),
].map((face) => ({
  ...face,
  kerningFile: kerningFile(face.id === 'regular' ? undefined : face.id),
}))

/** A face's sheet as text bitmaps, plus its kerning groups, read fresh so rebuilt sheets show. */
const loadSheet = async (face) => {
  const meta = JSON.parse(readFileSync(here(`../glyphs/${face.sheet}.json`), 'utf8'))
  const { data, info } = await sharp(here(`../glyphs/${face.sheet}.png`).pathname)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const on = (x, y) => data[(y * info.width + x) * 4 + 3] > 0
  const { glyphs, groups } = sheetGlyphs(meta, on, face.drawn)
  return {
    em: face.em,
    lineHeight: meta.lineHeight,
    baseline: meta.baseline,
    spacing: meta.spacing,
    glyphs,
    groups,
  }
}

/** An object key as Biome formats it: bare when it can be, quoted otherwise. */
const key = (pair) => {
  if (/^[\p{ID_Start}_$][\p{ID_Continue}$]*$/u.test(pair)) return pair
  if (pair.includes("'") && !pair.includes('"')) return `"${pair}"`
  return `'${pair.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`
}

const entries = (table) => {
  const pairs = Object.keys(table).sort()
  if (!pairs.length) return '{}'
  return `{\n${pairs.map((pair) => `  ${key(pair)}: ${table[pair]},\n`).join('')}}`
}

const saveKerning = (face, { kerning, exceptions }) =>
  writeFileSync(
    face.kerningFile,
    `/**
 * ${face.family} kerning in whole pixels; negative pulls a pair together. Edit with \`pnpm kern\` or by hand.
 *
 * Glyphs share a kerning group per side when that edge matches pixel for pixel, and accented letters
 * take their base letter's groups. A \`KERNING\` entry kerns every pair in its groups: the first
 * character's right side against the second's left side. \`EXCEPTIONS\` set single pairs and win.
 */
export const KERNING = ${entries(kerning)}

export const EXCEPTIONS = ${entries(exceptions)}
`,
  )

const isTable = (table) =>
  table &&
  typeof table === 'object' &&
  Object.entries(table).every(([pair, value]) => [...pair].length === 2 && Number.isInteger(value))

const files = {
  '/': ['kern-editor.html', 'text/html'],
  '/kerning-groups.mjs': ['kerning-groups.mjs', 'text/javascript'],
  '/FalseType.woff2': ['../dist/FalseType.woff2', 'font/woff2'],
}

createServer(async (req, res) => {
  const send = (status, body, type = 'application/json') => {
    res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
    res.end(body)
  }
  try {
    const url = new URL(req.url, 'http://localhost')
    const face = faces.find(({ id }) => id === (url.searchParams.get('face') ?? 'regular'))
    if (req.method === 'GET' && url.pathname in files) {
      const [file, type] = files[url.pathname]
      return send(200, readFileSync(here(file)), type)
    }
    if (req.method === 'GET' && url.pathname === '/faces')
      return send(200, JSON.stringify(faces.map(({ id, family }) => ({ id, family }))))
    if (!face) return send(404, '{"error":"No such face"}')
    if (req.method === 'GET' && url.pathname === '/data')
      return send(
        200,
        JSON.stringify({ ...(await loadSheet(face)), ...(await loadKerning(face.kerningFile)) }),
      )
    if (req.method === 'PUT' && url.pathname === '/kerning') {
      let body = ''
      for await (const chunk of req) body += chunk
      const tables = JSON.parse(body)
      if (!isTable(tables.kerning) || !isTable(tables.exceptions))
        return send(400, '{"error":"Expected pairs of two characters with whole-pixel values"}')
      saveKerning(face, tables)
      return send(204, '')
    }
    send(404, '{"error":"Not found"}')
  } catch (error) {
    console.error(error)
    send(500, JSON.stringify({ error: error.message }))
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Kerning editor: http://localhost:${PORT}`))
