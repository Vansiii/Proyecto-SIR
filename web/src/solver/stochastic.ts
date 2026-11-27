import { rng } from './rng'
import type { SirParams, SirSeries } from './types'

/** Binomial(n, p) por ensayos de Bernoulli: exacta y suficiente para n ≤ N = 1000. */
function binomial(n: number, p: number, u: () => number): number {
  let k = 0
  for (let i = 0; i < n; i++) if (u() < p) k++
  return k
}

/**
 * Cadena binomial de agentes (un paso = h días, usa p.h):
 *   nuevos ~ Bin(S, 1 − e^(−β·I/N·h)),  recuperados ~ Bin(I, 1 − e^(−γ·h)).
 * Pura y reproducible por semilla; S, I, R son enteros y S+I+R = N exacto.
 * Aleatoria a propósito: puede haber extinción temprana (el brote no despega).
 */
export function stochastic(p: SirParams, seed: number): SirSeries {
  const u = rng(seed)
  const steps = Math.round(p.days / p.h)
  const t = new Float64Array(steps + 1)
  const S = new Float64Array(steps + 1)
  const I = new Float64Array(steps + 1)
  const R = new Float64Array(steps + 1)
  S[0] = Math.round(p.S0)
  I[0] = Math.round(p.I0)
  R[0] = p.N - S[0] - I[0]
  for (let n = 0; n < steps; n++) {
    const inf = binomial(S[n]!, 1 - Math.exp(-p.beta * (I[n]! / p.N) * p.h), u)
    const rec = binomial(I[n]!, 1 - Math.exp(-p.gamma * p.h), u)
    t[n + 1] = (n + 1) * p.h
    S[n + 1] = S[n]! - inf
    I[n + 1] = I[n]! + inf - rec
    R[n + 1] = R[n]! + rec
  }
  return { t, S, I, R }
}
