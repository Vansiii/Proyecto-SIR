import type { SirSeries } from '../solver/types'

/** Número de puntos en pantalla: cada uno representa 1/1000 de la población. */
export const DOTS = 1000
export const S_ = 0
export const I_ = 1
export const R_ = 2

/** mulberry32: PRNG determinista de 32 bits. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Permutación barajada (Fisher–Yates con semilla): order[i] = rango del punto i. */
export function makeOrder(n: number, seed: number): Uint16Array {
  const o = Uint16Array.from({ length: n }, (_, i) => i)
  const r = rng(seed)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[o[i], o[j]] = [o[j]!, o[i]!]
  }
  return o
}

/**
 * Conteos por redondeo acumulado: nR=round(R·D/N), nRI=round((R+I)·D/N). Son monótonos en el tiempo
 * (R y R+I = N−S no decrecen), así que ningún punto retrocede, y siempre suman `dots`.
 */
export function stateCounts(S: number, I: number, R: number, N: number, dots = DOTS) {
  void S
  const nR = Math.min(dots, Math.max(0, Math.round((R / N) * dots)))
  const nRI = Math.min(dots, Math.max(nR, Math.round(((R + I) / N) * dots)))
  return { nS: dots - nRI, nI: nRI - nR, nR }
}

/** Rellena `out` (longitud = order.length) con el estado de cada punto en el índice n de la serie. */
export function assignStates(s: SirSeries, N: number, n: number, order: Uint16Array, out: Uint8Array): void {
  const { nR, nI } = stateCounts(s.S[n]!, s.I[n]!, s.R[n]!, N, order.length)
  const nRI = nR + nI
  for (let i = 0; i < order.length; i++) {
    const r = order[i]!
    out[i] = r < nR ? R_ : r < nRI ? I_ : S_
  }
}
