// Clawd, Claude Code's own mascot, on a 28 by 12 pixel canvas. A terminal cell
// holds 2 by 3 pixels but only two colours, so hats and props keep to cell edges.
// A pixel is about 1.5 times as tall as wide: shapes are drawn wide to look right.
// His proportions follow github.com/Revono/clawd-pet (MIT, (c) 2026 Revono).
export type Mood = 'idle' | 'thinking' | 'working' | 'waiting' | 'happy' | 'error' | 'tired' | 'asleep'

const W = 28
const H = 12
export const CLAWD_ROWS = H / 3
export const CLAWD_COLUMNS = W / 2 + 1 // with the space before him

const COLORS: Record<string, string> = {
  o: '#d97757',
  d: '#1f1e1d',
  k: '#1e293b',
  g: '#94a3b8',
  s: '#38bdf8',
  c: '#4ade80',
  w: '#f2f2f2',
  y: '#facc15',
  r: '#ef4444',
  b: '#3f6fd1',
  z: '#7dd3fc',
}

type Canvas = string[][]
type Eyes = 'open' | 'closed' | 'happy' | 'x'
type Arms = 'down' | 'up' | 'wave' | 'typeLeft' | 'typeRight'
type Look = { eyes: Eyes; glance?: number; arms?: Arms; isSlumped?: boolean; isStepping?: boolean }

const rect = (c: Canvas, x: number, y: number, w: number, h: number, color: string) => {
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) {
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) c[j]![i] = color
  }
}

const sprite = (c: Canvas, x: number, y: number, rows: string[]) =>
  rows.forEach((row, j) => [...row].forEach((color, i) => color !== '.' && rect(c, x + i, y + j, 1, 1, color)))

const HATS = {
  santa: ['..rrrrrrrrrrww', '..rrrrrrrrrrww', 'wwwwwwwwwwwwww'],
  beanie: ['..rrrrrrrrrr..', '..rrrrrrrrrr..', 'wwwwwwwwwwwwww'],
  nightcap: ['..bbbbbbbbbbww', '..bbbbbbbbbbww', 'zzzzzzzzzzzzzz'],
}

const hatFor = (mood: Mood, now: number): keyof typeof HATS | undefined => {
  const at = new Date(now)
  const month = at.getMonth() + 1
  if (mood === 'asleep' || at.getHours() >= 22 || at.getHours() < 6) return 'nightcap'
  if (month === 12 && at.getDate() >= 18 && at.getDate() <= 26) return 'santa'

  return month === 12 || month <= 2 ? 'beanie' : undefined
}

// Slumped, he sits a whole cell lower with his legs tucked in.
const drawBody = (c: Canvas, { eyes, glance = 0, arms = 'down', isSlumped = false, isStepping = false }: Look) => {
  const top = isSlumped ? 6 : 3
  rect(c, 2, top, 14, isSlumped ? 4 : 6, 'o')

  if (arms === 'up') rect(c, 0, top, 1, 3, 'o')
  if (arms === 'up' || arms === 'wave') rect(c, 17, top, 1, 3, 'o')
  rect(c, 0, top + (arms === 'typeLeft' ? 4 : 3), 2, 2, 'o')
  rect(c, 16, top + (arms === 'typeRight' ? 4 : 3), arms.startsWith('type') ? 3 : 2, 2, 'o')

  if (!isSlumped) for (const x of [3, 5, 12, 14]) rect(c, isStepping ? x + (x < 9 ? -1 : 1) : x, 9, 1, 1, 'o')

  const y = top + 1
  for (const [x, inward] of [[5 + glance, 1], [12 + glance, -1]] as const) {
    if (eyes === 'open') rect(c, x, y, 1, 2, 'd')
    if (eyes === 'closed') rect(c, Math.min(x, x + inward), y + 1, 2, 1, 'd')
    if (eyes === 'happy') sprite(c, x - 1, y, ['.d.', 'd.d'])
    if (eyes === 'x') sprite(c, x - 1, y - 1, ['d.d', '.d.', 'd.d'])
  }
}

const BULB = ['.yyyy.', 'yyyyyy', '.yyyy.', '.gggg.', '..gg..']
const SPARK = ['..y..', 'yyyyy', '..y..']
const ZED = ['zzzz', '..z.', '.z..', 'zzzz']
const CROSS = ['rr..rr', '.rrrr.', '..rr..', '.rrrr.', 'rr..rr']
const CODE = [
  ['cccc..', '..ssss'],
  ['..ssss', '..cc..'],
  ['..cc..', 'ssss..'],
]

const drawLaptop = (c: Canvas, t: number) => {
  rect(c, 20, 3, 8, 6, 'k')
  CODE[t % CODE.length]!.forEach((line, i) => sprite(c, 20, 4 + i * 3, [line]))
  rect(c, 19, 9, 9, 1, 'g')
}

const SCENES: Record<Mood, (c: Canvas, t: number) => void> = {
  idle: (c, t) => {
    const step = t % 8
    drawBody(c, { eyes: step === 6 ? 'closed' : 'open', glance: step === 2 || step === 3 ? 1 : 0, isStepping: step === 4 })
  },
  thinking: (c, t) => {
    const step = t % 4
    drawBody(c, { eyes: 'open', glance: 1 })
    rect(c, 19, 7, 1, 1, 'w')
    if (step === 1) rect(c, 21, 4, 2, 1, 'w')
    if (step >= 2) sprite(c, 21, 0, BULB)
  },
  working: (c, t) => {
    drawBody(c, { eyes: t % 6 === 5 ? 'closed' : 'open', glance: 1, arms: t % 2 ? 'typeLeft' : 'typeRight' })
    drawLaptop(c, t)
  },
  waiting: (c, t) => {
    drawBody(c, { eyes: 'open', arms: t % 2 ? 'down' : 'wave' })
    rect(c, 22, 0, 2, 6, 'y')
    rect(c, 22, 8, 2, 2, 'y')
  },
  happy: (c, t) => {
    drawBody(c, { eyes: 'happy', arms: t % 2 ? 'down' : 'up', isStepping: t % 2 === 0 })
    for (const [x, y] of t % 2 ? [[20, 8], [23, 1]] as const : [[20, 0], [23, 6]] as const) sprite(c, x, y, SPARK)
  },
  error: (c, t) => {
    drawBody(c, { eyes: 'x', isStepping: t % 2 === 1 })
    if (t % 3 < 2) sprite(c, 21, 3, CROSS)
  },
  tired: (c, t) => {
    drawBody(c, { eyes: 'closed', isSlumped: true })
    rect(c, 19, 3 + (t % 3) * 2, 1, 2, 'z')
  },
  asleep: (c, t) => {
    drawBody(c, { eyes: 'closed', isSlumped: true })
    sprite(c, 19, 6, ZED)
    if (t % 3 > 0) sprite(c, 24, 1, ZED)
  },
}

export const draw = (mood: Mood, t: number, now: number): Canvas => {
  const c: Canvas = Array.from({ length: H }, () => Array<string>(W).fill('.'))
  SCENES[mood](c, t)
  const hat = hatFor(mood, now)
  const top = c.findIndex(row => row[7] !== '.')
  if (hat) sprite(c, 2, top - 3, HATS[hat])

  return c
}

// The glyph whose lit sixths are the bits of `mask`: left to right, top to bottom.
const glyph = (mask: number): string => {
  const known: Record<number, string> = { 0: ' ', 21: '▌', 42: '▐', 63: '█' }

  return known[mask] ?? String.fromCodePoint(0x1fb00 + mask - 1 - (mask > 21 ? 1 : 0) - (mask > 42 ? 1 : 0))
}

// A cell's commonest colour is drawn over its next one, or over the terminal's own.
const toCell = (pixels: string[]) => {
  const count = (color: string) => pixels.filter(one => one === color).length
  const colors = [...new Set(pixels)].filter(one => one !== '.').sort((a, b) => count(b) - count(a))
  const ink = colors[0] ?? '.'
  const paper = pixels.includes('.') ? '.' : (colors[1] ?? '.')
  const mask = pixels.reduce((bits, one, i) => (one !== '.' && one !== paper ? bits | (1 << i) : bits), 0)

  return { text: glyph(mask), ink, paper }
}

export const clawd = (mood: Mood, t: number, now: number): string[] => {
  const c = draw(mood, t, now)

  return Array.from({ length: CLAWD_ROWS }, (_, row) => {
    const cells = Array.from({ length: W / 2 }, (_, column) => {
      const { text, ink, paper } = toCell([0, 1, 2].flatMap(j => [0, 1].map(i => c[row * 3 + j]![column * 2 + i]!)))
      if (ink === '.') return '#[default] '

      return `#[fg=${COLORS[ink]}]#[bg=${COLORS[paper] ?? 'default'}]${text}`
    })

    return `#[default] ${cells.join('')}#[default]`
  })
}
