import { metrics } from '../solver/metrics'
import { simulate } from '../solver/solver'
import type { SirParams } from '../solver/types'

export interface Check {
  id: 'conservation' | 'peak' | 'final'
  label: string
  /** lado izquierdo / lado derecho de la comparación */
  a: number
  b: number
  ok: boolean
  /** no aplica (p. ej. no hay pico) */
  na?: boolean
}

/** Comprobaciones analíticas sobre un horizonte largo (el tamaño final exige que el brote termine). */
export function verify(p: SirParams): Check[] {
  const q = { ...p, days: 1000 }
  const s = simulate(q)
  const m = metrics(s, q)

  let dev = 0
  for (let n = 0; n < s.t.length; n++) dev = Math.max(dev, Math.abs(s.S[n]! + s.I[n]! + s.R[n]! - q.N))

  const target = q.N / m.R0
  const hasPeak = m.peakDay !== null
  const lhs = Math.log(m.Sinf / q.S0)
  const rhs = (-m.R0 * (m.Rinf - q.R0)) / q.N

  return [
    { id: 'conservation', label: 'S + I + R = N (desviación máxima)', a: dev, b: 0, ok: dev < 1e-6 },
    {
      id: 'peak', label: 'S en el pico vs N/ℛ₀', a: m.SAtPeak, b: target,
      ok: !hasPeak || Math.abs(m.SAtPeak - target) < 0.005 * q.N, na: !hasPeak,
    },
    { id: 'final', label: 'ln(S∞/S₀) vs −ℛ₀(R∞−R(0))/N', a: lhs, b: rhs, ok: Math.abs(lhs - rhs) < 0.01 },
  ]
}
