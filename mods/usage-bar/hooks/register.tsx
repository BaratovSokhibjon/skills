import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import type { About, Cache, Context, Reading, UsageWindow, View } from '../types'
import { big } from './bigtext'
import { CLAWD_COLUMNS, clawd } from './clawd'
import type { Mood } from './clawd'
import { isAgentsList, listStrips, stripsShowing } from './strips'

const REFRESH_MS = 60_000
const TICK_MS = 10_000 // how often the cache countdown moves
const STALE_MS = 30 * 60_000
const FRAME_MS = 1000
const LIST_FRAMES = 10 // how often the agents list's figures are redrawn
const LEAVE_FRAMES = 3 // the title can take a moment to change on leaving
const HAPPY_MS = 20_000
const SLEEP_MS = 10 * 60_000
const LABEL_COLUMNS = 16
const FOLDER_COLUMNS = 24
const COLORS: Record<string, string> = {
  success: 'colour42',
  warning: 'colour214',
  error: 'colour203',
  inactive: 'colour245',
}

const view = atom({ plugin: 'usage-bar', key: 'view' } as const, {
  account: '',
  reading: null,
  cache: null,
  context: null,
  about: { model: '', effort: '', folder: '', startedAt: 0 },
  now: 0,
})

// True under bin/claude-top, whose tmux holds the strip above Claude Code.
const hasStrip = atom({ plugin: 'usage-bar', key: 'hasStrip' } as const, false)

const storeKey = (account: string) => `reading:${account}`

// Claude Code gives a mod no email unless the organization is managed, so it
// is read from the login record; nothing else in that file is kept.
const readAccount = async ($: EngineInterface): Promise<string> => {
  try {
    const dir = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? (await $.env.get('HOME'))
    const config = JSON.parse(await $.fs.read(`${dir}/.claude.json`))

    return String(config?.oauthAccount?.emailAddress ?? '')
  } catch {
    return ''
  }
}

// The effort in force: the logo names it from the start and after `/effort`,
// each model request once the logo has scrolled away.
let effort = ''

// What the main conversation is doing, for Clawd.
const doing = { isTurn: false, tools: 0, isAsking: false, end: '', endedAt: 0 }
let frame = 0

const moodOf = ({ reading, cache }: View, now: number): Mood => {
  if (doing.isAsking) return 'waiting'
  if (doing.tools > 0) return 'working'
  if (doing.isTurn) return 'thinking'
  if (doing.end === 'error' || doing.end === 'refusal') return 'error'
  if (doing.end === 'answer' && now - doing.endedAt < HAPPY_MS) return 'happy'
  const isCold = cache?.expiresAt !== undefined && cache.expiresAt <= now
  if (isCold || (doing.endedAt > 0 && now - doing.endedAt > SLEEP_MS)) return 'asleep'
  const isLow = [reading?.week, reading?.session].some(
    one => one && one.percentUsed >= 90 && !(one.resetsAt && Date.parse(one.resetsAt) <= now),
  )

  return isLow ? 'tired' : 'idle'
}

// `claude-opus-5-6[1m]` as `Opus 5.6`.
const modelName = (id: string): string => {
  const [family = '', ...version] = id.replace(/^.*claude-/, '').replace(/\[.*$/, '').replace(/-\d{8}$/, '').split('-')

  return `${family.charAt(0).toUpperCase()}${family.slice(1)} ${version.join('.')}`.trim()
}

// Redraws with this session's own cache figures and the time as it is now.
const tick = async ($: EngineInterface) => {
  const { promptCache, context: fill, startedAt } = await $.session.usage()
  const cache: Cache | null = promptCache
    ? { isWarm: promptCache.isWarm, expiresAt: promptCache.expiresAt }
    : null
  const context: Context | null =
    fill.tokens === undefined ? null : { tokens: fill.tokens, window: fill.window }
  const folder = (await $.session.cwd()).split('/').at(-1) || '/'
  const about: About = { model: modelName(await $.session.model()), effort, folder, startedAt }
  const now = await $.clock.now()
  await update($, view, old => ({ ...old, cache, context, about, now }))
  await drawStrip($, await read($, view))
}

const refresh = async ($: EngineInterface) => {
  const account = await readAccount($)
  const reading = ((await $.store.get(storeKey(account))) ?? null) as Reading | null
  await update($, view, old => ({ ...old, account, reading }))
  await tick($)
}

const record = async ($: EngineInterface, limits: readonly SessionRateLimit[]) => {
  const pick = (kind: string): UsageWindow | undefined => {
    const found = limits.find(one => one.kind === kind)

    return found && { percentUsed: found.percentUsed, resetsAt: found.resetsAt }
  }
  const week = pick('seven_day')
  const session = pick('five_hour')
  if (week || session) {
    const reading: Reading = { at: await $.clock.now(), week, session }
    await $.store.set(storeKey(await readAccount($)), reading)
  }
  await refresh($)
}

const span = (ms: number): string => {
  const minutes = Math.max(1, Math.round(ms / 60_000))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ${minutes % 60}m`

  return `${Math.floor(hours / 24)}d ${hours % 24}h`
}

const describe = (window: UsageWindow | undefined, now: number) => {
  if (!window) return { value: '--%', note: 'no reply yet', color: 'inactive' }
  const resetsAt = window.resetsAt ? Date.parse(window.resetsAt) : NaN
  const hasReset = resetsAt <= now
  const left = hasReset ? 100 : Math.max(0, Math.floor(100 - window.percentUsed))
  const color = left <= 10 ? 'error' : left <= 25 ? 'warning' : 'success'
  const note = hasReset ? 'window reset' : resetsAt > now ? `resets ${span(resetsAt - now)}` : ''

  return { value: `${left}%`, note, color }
}

const describeCache = (cache: Cache | null, now: number) => {
  if (cache?.expiresAt === undefined) {
    return { label: 'CACHE', value: '--', note: 'no reply yet', color: 'inactive' }
  }
  const left = cache.expiresAt - now
  if (!cache.isWarm || left <= 0) {
    return { label: 'CACHE COLD', value: 'COLD', note: left < 0 ? `${span(-left)} ago` : '', color: 'error' }
  }
  const isLastMinute = left < 60_000

  return {
    label: 'CACHE WARM',
    value: isLastMinute ? `${Math.ceil(left / 1000)}s` : `${Math.floor(left / 60_000)}m`,
    note: 'until cold',
    color: isLastMinute ? 'error' : left < 5 * 60_000 ? 'warning' : 'success',
  }
}

const compact = (tokens: number): string =>
  tokens >= 999_500 ? `${+(tokens / 1e6).toFixed(1)}M` : `${Math.round(tokens / 1000)}k`

const describeContext = (context: Context | null) => {
  const label = 'CONTEXT USED'
  if (!context) return { label, value: '--%', note: 'no reply yet', color: 'inactive' }
  const { tokens, window } = context
  const color = tokens > 150_000 ? 'error' : tokens > 80_000 ? 'warning' : 'success'

  return {
    label,
    value: `${Math.round((tokens / window) * 100)}%`,
    note: `${compact(tokens)} of ${compact(window)}`,
    color,
  }
}

type Bar = ReturnType<typeof layout>

const layout = ({ account, reading, cache, context, about, now }: View) => ({
  about: [
    { text: about.model, style: '#[bold]' },
    { text: about.effort, style: '#[fg=colour245]' },
    {
      text: about.folder.length > FOLDER_COLUMNS ? `${about.folder.slice(0, FOLDER_COLUMNS - 1)}…` : about.folder,
      style: '#[fg=colour111]',
    },
    { text: span(now - about.startedAt), style: '#[fg=colour245]' },
  ].filter(line => line.text !== ''), // some models take no effort
  account: account || 'not signed in',
  age: reading !== null && now - reading.at > STALE_MS ? `read ${span(now - reading.at)} ago` : '',
  metrics: [
    { label: 'WEEKLY LEFT', ...describe(reading?.week, now) },
    { label: 'SESSION LEFT', ...describe(reading?.session, now) },
    describeCache(cache, now),
    describeContext(context),
  ],
})

const RULE = `#[fg=colour240]${'─'.repeat(400)}`
const safe = (text: string) => text.replaceAll('#', '##').replaceAll('%', '%%')

const figureRows = (metrics: Bar['metrics']): string[] =>
  [0, 1, 2].map(y =>
    metrics
      .map(metric => {
        const side = [metric.label, metric.note, ''][y] ?? ''
        const style = y === 0 ? '#[default]#[bold]' : '#[default]#[fg=colour245]'

        return `#[fg=${COLORS[metric.color]}]${big(metric.value)[y]} ${style}${side.padEnd(Math.max(metric.label.length, metric.note.length))}`
      })
      .join('  '),
  )

const accountText = (bar: Bar) => safe([bar.account, bar.age].filter(Boolean).join(' · '))

// The strip's five rows in tmux's format language, where `#` starts a style.
const stripRows = (bar: Bar, mood: Mood, now: number): string[] => {
  const title = [...bar.about.map(({ text, style }) => ({ text: safe(text), style })), { text: accountText(bar), style: '#[fg=colour245]' }]
    .map(({ text, style }) => `${style}${text}#[default]`)
    .join('#[fg=colour240]  ·  ')

  // Clawd is left out of a window with no room beside the figures.
  const columns = bar.metrics.reduce(
    (n, m) => n + (big(m.value)[0]?.length ?? 0) + 1 + Math.max(m.label.length, m.note.length) + 2,
    CLAWD_COLUMNS,
  )
  const sprite = clawd(mood, frame, now).map(row => `#{?#{e|>=:#{client_width},${columns}},#[align=left]${row},}`)

  return [
    ...[title, ...figureRows(bar.metrics)].map((row, y) => `${sprite[y]}#[default]#[align=centre]${row}`),
    RULE,
  ]
}

// Over the agents list no one session is on screen: only the account's figures.
const listRows = (bar: Bar): string[] => [
  ...[`#[fg=colour111]#{b:pane_current_path}#[fg=colour240]  ·  #[fg=colour245]${accountText(bar)}`, ...figureRows(bar.metrics.slice(0, 2))].map(
    row => `#[default]#[align=centre]${row}`,
  ),
  RULE,
]

const paint = ($: EngineInterface, socket: string, rows: string[]): Promise<boolean> => {
  const sets = rows.flatMap((row, i) => [...(i ? [';'] : []), 'set', '-g', `status-format[${i}]`, row])

  return $.process.run(['tmux', '-L', socket, ...sets]).then(
    ran => ran.exitCode === 0,
    () => false,
  )
}

const isBackground = async ($: EngineInterface) => (await $.env.get('CLAUDE_CODE_SESSION_KIND')) === 'bg'

let drawn = ''
// Set once `←` has turned this session's window into the agents list.
let isHandedOver = false

// A session started in its own window draws there. Background sessions, which
// can inherit the socket's name from whoever started them, use `follow`.
const drawStrip = async ($: EngineInterface, current: View) => {
  const socket = await $.env.get('USAGE_BAR_SOCKET')
  if (!socket || isHandedOver || (await isBackground($))) return
  const strip = (await listStrips($)).find(one => one.socket === socket)
  if (strip && (strip.isOpen || isAgentsList(strip))) {
    isHandedOver = true
    await $.process.run(['tmux', '-L', socket, 'set', '-g', '@open', '1']).catch(() => null)

    return
  }
  const now = await $.clock.now()
  const rows = stripRows(layout(current), moodOf(current, now), now)
  if (rows.join('\n') === drawn) return
  const isDrawn = await paint($, socket, rows)
  drawn = isDrawn ? rows.join('\n') : ''
  await update($, hasStrip, () => isDrawn)
}

const configFolder = async ($: EngineInterface) =>
  (await $.env.get('CLAUDE_CONFIG_DIR')) ?? `${await $.env.get('HOME')}/.claude`

// Claude Code marks a background session's record `unwatched` while no window
// has it open.
const readWatch = async ($: EngineInterface) => {
  try {
    const { CLAUDE_PID } = await $.process.hookEnv()
    const record = JSON.parse(await $.fs.read(`${await configFolder($)}/sessions/${CLAUDE_PID}.json`))

    return { name: String(record.name ?? ''), isWatched: record.unwatched !== true }
  } catch {
    return { name: '', isWatched: false }
  }
}

let wasWatched = false
let leaving = 0
let isFollowing = false
let savedList = ''

// A background session draws in whichever window has it open, and keeps the
// account's figures over any window that shows the agents list.
const follow = async ($: EngineInterface) => {
  const { name, isWatched } = await readWatch($)
  if (isWatched && !wasWatched) await refresh($)
  if (!isWatched && wasWatched) leaving = LEAVE_FRAMES
  wasWatched = isWatched
  const isListDue = leaving > 0 || frame % LIST_FRAMES === 0
  leaving = Math.max(0, leaving - 1)
  if (!isWatched && !isListDue) return
  const strips = await listStrips($)
  const current = await read($, view)
  const now = await $.clock.now()
  const bar = layout({ ...current, now })

  if (isWatched) {
    const rows = stripRows(bar, moodOf(current, now), now)
    const painted = await Promise.all(stripsShowing(strips, name).map(one => paint($, one.socket, rows)))
    if (painted.includes(true)) await update($, hasStrip, () => true)
  }
  if (isListDue) {
    const rows = listRows(bar)
    await Promise.all(strips.filter(isAgentsList).map(one => paint($, one.socket, rows)))
    await saveList($, rows)
  }
}

// bin/claude-top starts `claude agents` from this copy.
const saveList = async ($: EngineInterface, rows: string[]) => {
  const text = rows.map((row, i) => `set -g status-format[${i}] '${row.replaceAll("'", '')}'\n`).join('')
  if (text === savedList) return
  savedList = text
  await $.fs.write(`${await configFolder($)}/mods-data/usage-bar-list.conf`, text).catch(() => undefined)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    for (const pane of await $.ui.panes()) await $.ui.close({ id: pane.id })
    await refresh($)
    const { rateLimits } = await $.session.usage()
    if (rateLimits.length > 0) await record($, rateLimits)
    $.clock.every(REFRESH_MS, () => void refresh($))
    $.clock.every(TICK_MS, () => void tick($))
    if (await isBackground($)) {
      $.clock.every(FRAME_MS, async () => {
        if (isFollowing) return
        isFollowing = true
        frame += 1
        try {
          await follow($)
        } finally {
          isFollowing = false
        }
      })
    } else if (await $.env.get('USAGE_BAR_SOCKET')) {
      $.clock.every(FRAME_MS, async () => {
        frame += 1
        await drawStrip($, await read($, view))
      })
    }

    return started
  })

  on('session.measure', async ($, e, next) => {
    await record($, e.rateLimits)

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    if (e.agentId === undefined && e.effort !== undefined) effort = String(e.effort)

    return yield* next(e)
  })

  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) Object.assign(doing, { isTurn: true, tools: 0, isAsking: false, end: '' })

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      Object.assign(doing, { isTurn: false, tools: 0, isAsking: false, end: e.reason, endedAt: await $.clock.now() })
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    doing.tools += 1
    if (e.tool === 'AskUserQuestion' || e.tool === 'ExitPlanMode') doing.isAsking = true
    try {
      return await next(e)
    } finally {
      doing.tools = Math.max(0, doing.tools - 1)
      doing.isAsking = false
    }
  })

  // A permission prompt is on screen until its tool runs or its call ends.
  on('ui.render', { component: 'Ask' }, ($, e, next) => {
    doing.isAsking = true

    return next(e)
  })

  on('tool.run', ($, e, next) => {
    doing.isAsking = false

    return next(e)
  })

  // Started without the strip: the bar is the first thing in the window.
  on('ui.render', { component: 'Welcome' }, async ($, e, next) => {
    // The logo can stop naming the effort mid-session, so no name changes nothing.
    if (e.props.isLive) effort = / with (.+) effort/.exec(e.props.model)?.[1] ?? effort
    if (!e.props.isLive || (await read($, hasStrip))) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const bar = layout(await read($, view))

    return (
      <Box flexDirection="column">
        <Text dimColor>{[...bar.about.map(({ text }) => text), bar.account, bar.age].filter(Boolean).join('  ·  ')}</Text>
        <Box flexDirection="row">
          {bar.metrics.map(metric => (
            <Box flexDirection="row" marginRight={2}>
              <Box flexDirection="column" marginRight={1}>
                {big(metric.value).map(row => (
                  <Text bold color={metric.color}>{row}</Text>
                ))}
              </Box>
              <Box flexDirection="column" width={LABEL_COLUMNS}>
                <Text bold>{metric.label}</Text>
                <Text dimColor>{metric.note || ' '}</Text>
              </Box>
            </Box>
          ))}
        </Box>
        <Text> </Text>
        {await next(e)}
      </Box>
    )
  })
}
