export type UsageWindow = { percentUsed: number; resetsAt?: string }

export type Reading = { at: number; week?: UsageWindow; session?: UsageWindow }

export type Cache = { isWarm: boolean; expiresAt?: number }

export type Context = { tokens: number; window: number }

export type About = { model: string; effort: string; folder: string; startedAt: number }

export type View = { account: string; reading: Reading | null; cache: Cache | null; context: Context | null; about: About; now: number }

declare module 'claude-code' {
  interface PluginState {
    'usage-bar': { view: View; hasStrip: boolean }
  }
}
