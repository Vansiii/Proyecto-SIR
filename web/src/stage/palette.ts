export const COLORS = { S: 0x4aa8ff, I: 0xff3b5c, R: 0x39e08f, bg: 0x060a14 } as const
export const CSS = { S: '#4aa8ff', I: '#ff3b5c', R: '#39e08f' } as const

/** Interpola dos colores 0xRRGGBB. */
export function mix(a: number, b: number, t: number): number {
  const k = Math.max(0, Math.min(1, t))
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k)
  return (ch(16) << 16) | (ch(8) << 8) | ch(0)
}
