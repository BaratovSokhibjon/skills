import type { EngineInterface } from 'claude-code'

// A window started by bin/claude-top, as its private tmux server describes it.
export type Strip = { socket: string; isOpen: boolean; title: string }

// One line per window: its socket, `1` once background sessions may draw there
// (`claude agents`), and the title, left empty while it is only the host name.
const LIST = `for s in "\${TMUX_TMPDIR:-/tmp}/tmux-$(id -u)"/claude-top-*; do
  [ -S "$s" ] && tmux -S "$s" display-message -p '#{b:socket_path}|#{@open}|#{?#{==:#{pane_title},#{host}},,#{pane_title}}' 2>/dev/null
done; true`

export async function listStrips($: EngineInterface): Promise<Strip[]> {
  const ran = await $.process.run(['sh', '-c', LIST]).catch(() => null)

  return (ran?.stdout ?? '')
    .split('\n')
    .filter(line => line.includes('|'))
    .map(line => {
      const [socket = '', open = '', ...title] = line.split('|')

      return { socket, isOpen: open === '1', title: title.join('|').trim() }
    })
}

export const isAgentsList = (strip: Strip): boolean => strip.title.endsWith('claude agents')

// The windows showing the session called `name`. A title that names no session
// yet counts only when no window names this one.
export const stripsShowing = (strips: Strip[], name: string): Strip[] => {
  const shown = strips.filter(strip => strip.isOpen && !isAgentsList(strip))
  const titleOf = (strip: Strip) => strip.title.replace(/^[^\p{L}\p{N}]+\s/u, '')
  const named = shown.filter(strip => name !== '' && (strip.title === name || titleOf(strip) === name))
  if (named.length > 0) return named

  return shown.length === 1 ? shown : shown.filter(strip => ['', 'Claude Code'].includes(titleOf(strip)))
}
