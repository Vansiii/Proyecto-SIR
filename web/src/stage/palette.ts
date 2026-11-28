// Fluoróforos de microscopía: DAPI (S), mCherry (I), GFP (R). Ámbar = capacidad hospitalaria.
export const COLORS = { S: 0x5c8dff, I: 0xff3366, R: 0x3fea94, warn: 0xffb43d, bg: 0x000000 } as const
export const CSS = { S: '#5c8dff', I: '#ff3366', R: '#3fea94', warn: '#ffb43d' } as const
export const FONT = {
  num: '"IBM Plex Mono", ui-monospace, Consolas, monospace',
  serif: '"Fraunces Variable", Georgia, serif',
} as const

/** Interpola dos colores 0xRRGGBB. */
export function mix(a: number, b: number, t: number): number {
  const k = Math.max(0, Math.min(1, t))
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k)
  return (ch(16) << 16) | (ch(8) << 8) | ch(0)
}
