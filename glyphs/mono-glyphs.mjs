/**
 * FalseType Mono: every glyph sits in a 6 pixel cell, 5 columns of ink and 1 of air. A character
 * not redrawn here takes its FalseType glyph, centred in the cell, so only glyphs wider than 5
 * columns and the letters that need serifs to fill a cell live here. Bitmaps use the same 11 row
 * frame as `EXTRA_GLYPHS`: rows top to bottom from the cap top, `#` for ink.
 */
export const MONO_GLYPHS = {
  // Narrow letters with serifs, so they fill the cell.
  i: ['.....', '..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  ı: ['.....', '.....', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '...##'],
  j: ['.....', '...#.', '.....', '..##.', '...#.', '...#.', '...#.', '...#.', '...#.', '.##..'],
  f: ['..##.', '.#..#', '.#...', '###..', '.#...', '.#...', '.#...', '.#...'],
  t: ['.....', '.....', '.#...', '####.', '.#...', '.#...', '.#...', '..##.'],

  // Wide letters narrowed to 5 columns.
  A: ['..#..', '.#.#.', '.#.#.', '#...#', '#...#', '#####', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  G: ['.###.', '#...#', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  S: ['.###.', '#...#', '#....', '.##..', '...#.', '....#', '#...#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['##..#', '.#.#.', '.#.#.', '..#..', '..#..', '.#.#.', '.#.#.', '#..##'],
  Y: ['#...#', '#...#', '.#.#.', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '..#..', '.#...', '#....', '#####'],
  m: ['.....', '.....', '.....', '####.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
  q: ['.....', '.....', '.....', '.##.#', '#..##', '#...#', '#...#', '.####', '....#', '....#'],
  w: ['.....', '.....', '.....', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
  Æ: ['.####', '#.#..', '#.#..', '#.###', '###..', '#.#..', '#.#..', '#.###'],
  æ: ['.....', '.....', '.....', '##.#.', '..#.#', '.####', '#.#..', '.#.##'],
  Œ: ['.####', '#.#..', '#.#..', '#.###', '#.#..', '#.#..', '#.#..', '.####'],
  œ: ['.....', '.....', '.....', '.#.#.', '#.#.#', '#.###', '#.#..', '.#.##'],
  Ð: ['####.', '#...#', '#...#', '###.#', '#...#', '#...#', '#...#', '####.'],
  Ø: ['.####', '#..##', '#..##', '#.#.#', '#.#.#', '##..#', '##..#', '####.'],

  // Wide symbols narrowed to 5 columns. The em dash and ™ fill the cell.
  '&': ['.##..', '#..#.', '#..#.', '.##..', '#.#.#', '#..#.', '#..#.', '.##.#'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '#....', '.###.'],
  '©': ['.###.', '#...#', '#.###', '##..#', '##..#', '#.###', '#...#', '.###.'],
  '®': ['.###.', '#...#', '###.#', '##.##', '###.#', '##.##', '#...#', '.###.'],
  '™': ['####.#', '.#.###', '.#.#.#', '.#.#.#'],
  '—': ['......', '......', '......', '......', '......', '######'],
  '€': ['..###', '.#...', '####.', '.#...', '####.', '.#...', '.#...', '..###'],
  '←': ['.....', '.....', '..#..', '.#...', '#####', '.#...', '..#..'],
  '→': ['.....', '.....', '..#..', '...#.', '#####', '...#.', '..#..'],
  '↔': ['.....', '.....', '.....', '.#.#.', '#####', '.#.#.'],
  '✓': ['.....', '....#', '....#', '...#.', '#..#.', '.#.#.', '..#..'],
  '✔': ['.....', '....#', '...##', '#.##.', '###..', '.#...'],
  '✘': ['.....', '#...#', '##.##', '.###.', '..#..', '.###.', '##.##', '#...#'],
  '★': ['.....', '..#..', '.###.', '#####', '.###.', '.#.#.', '#...#'],
  '☆': ['.....', '..#..', '.#.#.', '#...#', '.#.#.', '#.#.#', '#...#'],
  '♥': ['.....', '.....', '.#.#.', '#####', '#####', '.###.', '..#..'],
  '♡': ['.....', '.....', '.#.#.', '#.#.#', '#...#', '.#.#.', '..#..'],
}

/**
 * Code ligatures: one bitmap spanning every cell of its sequence, in the cap frame. Longer
 * sequences come first, so `===` wins over `==`.
 */
export const MONO_LIGATURES = {
  '!==': [
    '..................',
    '............#.....',
    '...........#......',
    '.################.',
    '.........#........',
    '.################.',
    '.......#..........',
    '.################.',
    '.....#............',
    '....#.............',
  ],
  '===': [
    '..................',
    '..................',
    '..................',
    '.################.',
    '..................',
    '.################.',
    '..................',
    '.################.',
  ],
  '<=>': [
    '..................',
    '..................',
    '..................',
    '...#..........#...',
    '..##############..',
    '.#..............#.',
    '..##############..',
    '...#..........#...',
  ],
  '->': [
    '............',
    '............',
    '............',
    '........#...',
    '.........#..',
    '.##########.',
    '.........#..',
    '........#...',
  ],
  '<-': [
    '............',
    '............',
    '............',
    '...#........',
    '..#.........',
    '.##########.',
    '..#.........',
    '...#........',
  ],
  '=>': [
    '............',
    '............',
    '............',
    '........#...',
    '.#########..',
    '..........#.',
    '.#########..',
    '........#...',
  ],
  '==': [
    '............',
    '............',
    '............',
    '............',
    '.##########.',
    '............',
    '.##########.',
  ],
  '!=': [
    '............',
    '............',
    '........#...',
    '.......#....',
    '.##########.',
    '.....#......',
    '.##########.',
    '...#........',
    '..#.........',
  ],
  '>=': [
    '............',
    '...##.......',
    '.....##.....',
    '.......##...',
    '.....##.....',
    '...##.......',
    '............',
    '...######...',
  ],
  '<=': [
    '............',
    '.......##...',
    '.....##.....',
    '...##.......',
    '.....##.....',
    '.......##...',
    '............',
    '...######...',
  ],
}

// Generated cells span the whole em, 12 rows from the em top, so lines and blocks join between
// lines at `line-height: 1`.
const CELL = 6
const EM = 12
const ROW = 5 // light horizontal line
const COL = 2 // light vertical line, the centre of the 5 ink columns

const paint = (draw) => {
  const grid = Array.from({ length: EM }, () => Array(CELL).fill('.'))
  draw((x0, x1, y0, y1) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) grid[y][x] = '#'
  })
  return grid.map((row) => row.join(''))
}

/** A light (1) or heavy (2) line with arms toward the given sides: u d l r. */
const line = (arms, weight) =>
  paint((fill) => {
    const end = weight - 1
    if (arms.includes('l')) fill(0, COL + end, ROW, ROW + end)
    if (arms.includes('r')) fill(COL, CELL - 1, ROW, ROW + end)
    if (arms.includes('u')) fill(COL, COL + end, 0, ROW + end)
    if (arms.includes('d')) fill(COL, COL + end, ROW, EM - 1)
  })

/** Two parallel lines, one pixel apart, that turn and join like the Unicode double lines. */
const double = (arms) =>
  paint((fill) => {
    const [u, d, l, r] = ['u', 'd', 'l', 'r'].map((side) => arms.includes(side))
    const [top, bottom, left, right] = [ROW - 1, ROW + 1, COL - 1, COL + 1]
    if (l) {
      fill(0, u ? left : d ? right : COL, top, top)
      fill(0, d ? left : u ? right : COL, bottom, bottom)
    }
    if (r) {
      fill(u ? right : d ? left : COL, CELL - 1, top, top)
      fill(d ? right : u ? left : COL, CELL - 1, bottom, bottom)
    }
    if (u) {
      fill(left, left, 0, l ? top : r ? bottom : ROW)
      fill(right, right, 0, r ? top : l ? bottom : ROW)
    }
    if (d) {
      fill(left, left, l ? bottom : r ? top : ROW, EM - 1)
      fill(right, right, r ? bottom : l ? top : ROW, EM - 1)
    }
  })

/** A light corner with its corner pixel cut, so it reads as rounded. */
const rounded = (arms) => {
  const rows = line(arms, 1)
  return rows.map((row, y) => (y === ROW ? `${row.slice(0, COL)}.${row.slice(COL + 1)}` : row))
}

const SHAPES = ['lr', 'ud', 'rd', 'ld', 'ur', 'ul', 'udr', 'udl', 'lrd', 'lru', 'udlr']
const boxes = (chars, draw) => Object.fromEntries([...chars].map((c, i) => [c, draw(SHAPES[i])]))

const eighths = (n, size) => Math.round((n * size) / 8)
const blocks = {
  '▀': paint((fill) => fill(0, CELL - 1, 0, EM / 2 - 1)),
  ...Object.fromEntries(
    [...'▁▂▃▄▅▆▇█'].map((c, i) => [
      c,
      paint((fill) => fill(0, CELL - 1, EM - eighths(i + 1, EM), EM - 1)),
    ]),
  ),
  ...Object.fromEntries(
    [...'▉▊▋▌▍▎▏'].map((c, i) => [
      c,
      paint((fill) => fill(0, eighths(7 - i, CELL) - 1, 0, EM - 1)),
    ]),
  ),
  '▐': paint((fill) => fill(CELL / 2, CELL - 1, 0, EM - 1)),
  '░': paint((fill) => {
    for (let y = 0; y < EM; y += 2) for (let x = 0; x < CELL; x += 2) fill(x, x, y, y)
  }),
  '▒': paint((fill) => {
    for (let y = 0; y < EM; y++) for (let x = y % 2; x < CELL; x += 2) fill(x, x, y, y)
  }),
  '▓': paint((fill) => {
    for (let y = 0; y < EM; y++)
      for (let x = 0; x < CELL; x++) if (x % 2 === 0 || y % 2 === 0) fill(x, x, y, y)
  }),
  '▔': paint((fill) => fill(0, CELL - 1, 0, eighths(1, EM) - 1)),
  '▕': paint((fill) => fill(CELL - 1, CELL - 1, 0, EM - 1)),
}
// Quadrants, as [upper left, upper right, lower left, lower right].
const QUADRANTS = {
  '▖': [0, 0, 1, 0],
  '▗': [0, 0, 0, 1],
  '▘': [1, 0, 0, 0],
  '▙': [1, 0, 1, 1],
  '▚': [1, 0, 0, 1],
  '▛': [1, 1, 1, 0],
  '▜': [1, 1, 0, 1],
  '▝': [0, 1, 0, 0],
  '▞': [0, 1, 1, 0],
  '▟': [0, 1, 1, 1],
}
for (const [c, quads] of Object.entries(QUADRANTS))
  blocks[c] = paint((fill) =>
    quads.forEach((on, q) => {
      if (!on) return
      const x = (q % 2) * (CELL / 2)
      const y = Math.floor(q / 2) * (EM / 2)
      fill(x, x + CELL / 2 - 1, y, y + EM / 2 - 1)
    }),
  )

// Braille: 2x2 dots on a 3 pixel pitch in both directions, so dots stay evenly spaced across
// cells and lines. Bit order follows Unicode: dots 1-3 down the left, 4-6 down the right, then 7, 8.
const DOTS = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 1],
  [1, 2],
  [0, 3],
  [1, 3],
]
const braille = Object.fromEntries(
  Array.from({ length: 256 }, (_, bits) => [
    String.fromCharCode(0x2800 + bits),
    paint((fill) =>
      DOTS.forEach(([col, row], bit) => {
        if (!(bits & (1 << bit))) return
        const x = col * 3
        const y = 1 + row * 3
        fill(x, x + 1, y, y + 1)
      }),
    ),
  ]),
)

/** Box drawing, block elements and Braille, drawn over the whole em. */
export const MONO_CELLS = {
  ...boxes('─│┌┐└┘├┤┬┴┼', (arms) => line(arms, 1)),
  ...boxes('━┃┏┓┗┛┣┫┳┻╋', (arms) => line(arms, 2)),
  ...boxes('═║╔╗╚╝╠╣╦╩╬', double),
  '╭': rounded('rd'),
  '╮': rounded('ld'),
  '╯': rounded('ul'),
  '╰': rounded('ur'),
  '╴': line('l', 1),
  '╵': line('u', 1),
  '╶': line('r', 1),
  '╷': line('d', 1),
  ...blocks,
  ...braille,
}
