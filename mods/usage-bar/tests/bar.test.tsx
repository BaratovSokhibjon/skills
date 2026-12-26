import { CLAWD_COLUMNS, CLAWD_ROWS, clawd } from '../hooks/clawd'
import { expect, mock, test } from 'claude-code/testing'

const NOW = Date.parse('2026-01-01T12:00:00Z')
const LIMITS = [
  { kind: 'five_hour', percentUsed: 80, resetsAt: '2026-01-01T14:10:00Z' },
  { kind: 'seven_day', percentUsed: 37.5, resetsAt: '2026-01-04T12:00:00Z' },
]
const HEADER = {
  plugin: 'usage-bar',
  surface: 'terminal',
  component: 'Welcome',
  requestId: 'site:welcome',
  props: { version: '1', model: '', plan: '', cwd: '/', agent: null, isLive: true },
} as any

const start = async ($: any, on: any, rateLimits: unknown[], { store = {}, env = {}, promptCache = undefined as unknown } = {}) => {
  const ran: string[][] = []
  mock.env(on, { HOME: '/h', ...env })
  mock.store(on, store)
  const clock = mock.clock(on, { now: NOW })
  const session = { name: 'mine', unwatched: true as boolean | undefined }
  const strips = { stdout: '' }
  on('process.hookEnv', () => ({ value: { CLAUDE_PID: '7' } }))
  on('fs.write', () => ({ value: undefined }))
  on('fs.read', (_: unknown, e: any) => ({
    value: JSON.stringify(e.path.endsWith('/sessions/7.json') ? session : { oauthAccount: { emailAddress: 'me@example.com' } }),
  }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { window: 200_000, tokens: 90_000 }, rateLimits, promptCache } }))
  on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
  on('session.cwd', () => ({ value: '/work/brd' }))
  on('ui.panes', () => ({ value: [] }))
  on('ui.render', ($: any, e: any) => $.ui.resolve(e).Text({ children: 'engine' }))
  on('process.run', (_: unknown, e: any) => {
    if (e.argv[0] === 'sh') return { value: { exitCode: 0, stdout: strips.stdout, stderr: '' } }
    ran.push(e.argv)

    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  return Object.assign(ran, { clock, session, strips })
}

test('fills the strip, and leaves the header alone', async ($, on) => {
  const ran = await start($, on, LIMITS, { env: { USAGE_BAR_SOCKET: 'sock' } })
  const strip = ran.at(-1)?.join('\n') ?? ''
  for (const words of ['sock', 'me@example.com', 'resets 3d 0h', 'resets 2h 10m', 'colour214', 'CONTEXT USED', '90k of 200k', 'Opus 5.6', 'brd']) {
    expect(strip.includes(words)).toBe(true)
  }
  const ui = await $.ui.mount(HEADER)
  expect(await ui.find({ type: 'Text', text: /WEEKLY LEFT/ })).toBeUndefined()
  await ui.unmount()
})

test('without the strip the header shows the saved reading, 100% once a window reset', async ($, on) => {
  const saved = { at: NOW - 3 * 3600_000, session: { percentUsed: 90, resetsAt: '2026-01-01T11:00:00Z' } }
  const ran = await start($, on, [], { store: { 'reading:me@example.com': saved } })
  expect(ran.length).toBe(0)
  const ui = await $.ui.mount(HEADER)
  expect(await ui.find({ type: 'Text', text: /window reset/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Opus 5\.6.*brd.*me@example\.com/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /read 3h 0m ago/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /no reply yet/ })).toBeDefined()
  await ui.unmount()
})

test('counts the cache down to cold', async ($, on) => {
  const promptCache = { isWarm: true, ttl: '1h', expiresAt: NOW + 6 * 60_000 }
  const ran = await start($, on, LIMITS, { env: { USAGE_BAR_SOCKET: 'sock' }, promptCache })
  const strip = () => ran.at(-1)?.join('\n') ?? ''
  expect(strip().includes('CACHE WARM')).toBe(true)
  const first = strip()
  await ran.clock.advance(2 * 60_000)
  expect(strip().includes('CACHE WARM')).toBe(true)
  expect(strip() === first).toBe(false)
  await ran.clock.advance(7 * 60_000)
  expect(strip().includes('CACHE COLD')).toBe(true)
  expect(strip().includes('3m ago')).toBe(true)
})

test('Clawd acts out the session', async ($, on) => {
  on('turn.start', (_: unknown, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  const ran = await start($, on, LIMITS, { env: { USAGE_BAR_SOCKET: 'sock' } })
  const strip = () => ran.at(-1)?.join('\n') ?? ''
  expect(strip().includes('#d97757')).toBe(true)
  const before = strip()
  await ($ as any).turn.start({ turnId: 't', text: 'hi' })
  await ran.clock.advance(1000)
  expect(strip() === before).toBe(false)
  await ($ as any).turn.complete({ turnId: 't', text: 'ok', reason: 'answer', durationMs: 1 })
  await ran.clock.advance(1000)
  expect(strip().includes('#facc15')).toBe(true)
  await ran.clock.advance(11 * 60_000)
  expect(strip().includes('#7dd3fc')).toBe(true)
})

test('every pose fills 4 rows of 15 cells', () => {
  for (const mood of ['idle', 'thinking', 'working', 'waiting', 'happy', 'error', 'tired', 'asleep'] as const) {
    for (let t = 0; t < 12; t++) {
      const rows = clawd(mood, t, NOW)
      expect(rows.length).toBe(CLAWD_ROWS)
      expect(rows.every(row => [...row.replace(/#\[[^\]]*\]/g, '')].length === CLAWD_COLUMNS)).toBe(true)
      expect(rows.join('').includes('undefined')).toBe(false)
    }
  }
})

const BACKGROUND = { CLAUDE_CODE_SESSION_KIND: 'bg', USAGE_BAR_SOCKET: 'inherited' }

test('a background session draws only in the window that has it open', async ($, on) => {
  const ran = await start($, on, LIMITS, { env: BACKGROUND })
  ran.strips.stdout = 'top-1|1|✳ mine\ntop-2|1|other\ntop-3||mine\n'
  await ran.clock.advance(3000)
  expect(ran.length).toBe(0)
  ran.session.unwatched = undefined
  await ran.clock.advance(1000)
  expect(ran.map(argv => argv[2]).join()).toBe('top-1')
  expect(ran.at(-1)?.join('').includes('CONTEXT USED')).toBe(true)
})

test('leaving for the agents list leaves only the account figures', async ($, on) => {
  const ran = await start($, on, LIMITS, { env: BACKGROUND })
  ran.strips.stdout = 'top-1|1|mine\n'
  ran.session.unwatched = undefined
  await ran.clock.advance(2000)
  ran.strips.stdout = 'top-1|1|2 awaiting input · claude agents\n'
  ran.session.unwatched = true
  await ran.clock.advance(1000)
  const strip = ran.at(-1)?.join('') ?? ''
  expect(strip.includes('WEEKLY LEFT')).toBe(true)
  expect(strip.includes('pane_current_path')).toBe(true)
  expect(strip.includes('CONTEXT USED')).toBe(false)
})

test('a session stops drawing once its window shows the agents list', async ($, on) => {
  const ran = await start($, on, LIMITS, { env: { USAGE_BAR_SOCKET: 'top-1' } })
  ran.strips.stdout = 'top-1||1 working · claude agents\n'
  await ran.clock.advance(1000)
  expect(ran.at(-1)?.join(' ')).toBe('tmux -L top-1 set -g @open 1')
  const count = ran.length
  ran.strips.stdout = 'top-1|1|other\n'
  await ran.clock.advance(30_000)
  expect(ran.length).toBe(count)
})
