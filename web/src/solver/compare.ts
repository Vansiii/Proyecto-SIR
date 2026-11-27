import { simulate } from './solver'
import type { SirParams, SirSeries } from './types'

/** Paso de la referencia RK4 del informe. */
export const REF_H = 0.1

/** Serie RK4 h=0,1 con los mismos parámetros físicos que p: la referencia de precisión. */
export function reference(p: SirParams): SirSeries {
  return simulate({ ...p, method: 'rk4', h: REF_H })
}

/** Error máximo en infectados, |I(t) − I_ref(t)|, de la serie s frente a la referencia (interpolación lineal). */
export function maxErrorI(s: SirSeries, ref: SirSeries): { err: number; day: number } {
  const h = ref.t[1]! - ref.t[0]!
  let err = 0
  let day = 0
  for (let n = 0; n < s.t.length; n++) {
    const x = s.t[n]! / h
    const k = Math.min(ref.I.length - 2, Math.floor(x + 1e-9))
    const f = x - k
    const iRef = ref.I[k]! * (1 - f) + ref.I[k + 1]! * f
    const e = Math.abs(s.I[n]! - iRef)
    if (e > err) {
      err = e
      day = s.t[n]!
    }
  }
  return { err, day }
}

export interface StepRow {
  n: number
  t: number
  S: number
  I: number
  R: number
}

/** Primeras `count` filas (n, Sₙ, Iₙ, Rₙ) de una serie. */
export function stepRows(s: SirSeries, count: number): StepRow[] {
  const rows: StepRow[] = []
  for (let n = 0; n < Math.min(count, s.t.length); n++) rows.push({ n, t: s.t[n]!, S: s.S[n]!, I: s.I[n]!, R: s.R[n]! })
  return rows
}
