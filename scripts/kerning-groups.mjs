// Kerning groups, lookup and contact checks, shared by `kern-editor.mjs` and the editor page it serves.
// A glyph is `{ char, width, rows }`: rows top to bottom over the sheet's line height, `#` for ink.

/** Pixels from the cell edge to the first ink on each row from `from` down, `.` for an empty row. */
const profile = (glyph, side, from) =>
  glyph.rows
    .slice(from)
    .map((row) => {
      if (!row.includes('#')) return '.'
      return side === 'left' ? row.indexOf('#') : row.length - 1 - row.lastIndexOf('#')
    })
    .join()

/**
 * Group glyphs whose left or right edges match pixel for pixel below `headroom`, the rows where marks
 * over capitals sit. A letter composed from a base takes the base's groups (`baseOf` maps it to its
 * base). Returns, per side, each character's group: the group's first member in sheet order.
 */
export const kerningGroups = (glyphs, { headroom, baseOf }) => {
  const byChar = new Map(glyphs.map((g) => [g.char, g]))
  const source = (g) => {
    let char = g.char
    while (byChar.has(baseOf[char])) char = baseOf[char]
    return byChar.get(char)
  }
  const sides = {}
  for (const side of ['left', 'right']) {
    const first = new Map()
    const groupOf = {}
    for (const g of glyphs) {
      const key = profile(source(g), side, headroom)
      if (!first.has(key)) first.set(key, g.char)
      groupOf[g.char] = first.get(key)
    }
    sides[side] = groupOf
  }
  return sides
}

/** The pair of groups a pair of characters kerns as: the first's right side, the second's left. */
export const groupPair = (groups, a, b) => `${groups.right[a]}${groups.left[b]}`

/**
 * Kerning in pixels for any two characters: their exception if there is one, otherwise the value
 * of the `kerning` pair that shares their groups, otherwise 0.
 */
export const kerningLookup = ({ kerning, exceptions }, groups) => {
  const byGroups = new Map(
    Object.entries(kerning).map(([pair, value]) => [groupPair(groups, ...pair), value]),
  )
  return (a, b) => exceptions[a + b] ?? byGroups.get(groupPair(groups, a, b)) ?? 0
}

/** Ink pixels of `right` that overlap or touch `left`, edge or corner, when set `kern` apart. */
export const contacts = (left, right, kern, spacing) => {
  const offset = left.width + spacing + kern
  const ink = (y, x) => left.rows[y]?.[x] === '#'
  const hits = []
  right.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '#') continue
      const lx = offset + x
      const near = [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => ink(y + dy, lx + dx)))
      if (near) hits.push([x, y])
    }
  })
  return hits
}
