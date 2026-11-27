import type { SirMetrics, SirParams, SirSeries } from './types'

/** Magnitudes derivadas de una serie: pico, tamaño final, umbral de inmunidad colectiva. */
export function metrics(s: SirSeries, p: SirParams): SirMetrics {
  let k = 0
  for (let n = 1; n < s.I.length; n++) if (s.I[n]! > s.I[k]!) k = n
  const last = s.t.length - 1
  const R0 = p.beta / p.gamma
  return {
    R0,
    Re: (R0 * p.S0) / p.N,
    peakDay: k === 0 ? null : s.t[k]!,
    peakI: s.I[k]!,
    SAtPeak: s.S[k]!,
    Sinf: s.S[last]!,
    Rinf: s.R[last]!,
    totalInfected: s.R[last]! - p.R0,
    herdThreshold: 1 - 1 / R0,
  }
}
