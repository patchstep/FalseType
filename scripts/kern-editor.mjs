// Serve the kerning editor on http://localhost:4870 and save its edits to `glyphs/kerning.mjs`.
// Run `pnpm kern`. Set PORT to use another port.
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import sharp from 'sharp'
import { COMPOSED, EXTRA_GLYPHS } from '../glyphs/extra-glyphs.mjs'
import { kerningGroups } from './kerning-groups.mjs'

const PORT = Number(process.env.PORT ?? 4870)
const CAP_ROWS = 8
const here = (file) => new URL(file, import.meta.url)
const KERNING_FILE = here('../glyphs/kerning.mjs')

/** The proportional sheet as text bitmaps, plus its kerning groups. */
const loadSheet = async () => {
  const meta = JSON.parse(readFileSync(here('../glyphs/sheet.json'), 'utf8'))
  const { data, info } = await sharp(here('../glyphs/sheet.png').pathname)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const glyphs = meta.glyphs
    .filter((g) => [...g.char].length === 1)
    .map((g) => ({
      char: g.char,
      width: g.width,
      rows: Array.from({ length: meta.lineHeight }, (_, y) =>
        Array.from({ length: g.width }, (_, x) =>
          data[(y * info.width + g.x + x) * 4 + 3] > 0 ? '#' : '.',
        ).join(''),
      ),
    }))
  const baseOf = Object.fromEntries(
    Object.entries(COMPOSED)
      .filter(([char]) => !(char in EXTRA_GLYPHS))
      .map(([char, [base]]) => [char, base]),
  )
  const groups = kerningGroups(glyphs, { headroom: meta.baseline - CAP_ROWS, baseOf })
  return {
    lineHeight: meta.lineHeight,
    baseline: meta.baseline,
    spacing: meta.spacing,
    glyphs,
    groups,
  }
}

const loadKerning = async () => {
  const { KERNING, EXCEPTIONS } = await import(`${KERNING_FILE.href}?${Date.now()}`)
  return { kerning: KERNING, exceptions: EXCEPTIONS }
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

const saveKerning = ({ kerning, exceptions }) =>
  writeFileSync(
    KERNING_FILE,
    `/**
 * FalseType kerning in whole pixels; negative pulls a pair together. Edit with \`pnpm kern\` or by hand.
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

const sheet = await loadSheet()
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
    if (req.method === 'GET' && req.url in files) {
      const [file, type] = files[req.url]
      return send(200, readFileSync(here(file)), type)
    }
    if (req.method === 'GET' && req.url === '/data')
      return send(200, JSON.stringify({ ...sheet, ...(await loadKerning()) }))
    if (req.method === 'PUT' && req.url === '/kerning') {
      let body = ''
      for await (const chunk of req) body += chunk
      const tables = JSON.parse(body)
      if (!isTable(tables.kerning) || !isTable(tables.exceptions))
        return send(400, '{"error":"Expected pairs of two characters with whole-pixel values"}')
      saveKerning(tables)
      return send(204, '')
    }
    send(404, '{"error":"Not found"}')
  } catch (error) {
    console.error(error)
    send(500, JSON.stringify({ error: error.message }))
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Kerning editor: http://localhost:${PORT}`))
