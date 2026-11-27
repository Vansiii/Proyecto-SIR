import type { SirParams, SirSeries } from './types'

type State = [number, number, number]

/** Lado derecho del sistema (1)–(3): devuelve [dS, dI, dR]. */
function rhs(S: number, I: number, beta: number, gamma: number, N: number): State {
  const inf = (beta * S * I) / N
  return [-inf, inf - gamma * I, gamma * I]
}

/** Resuelve el sistema SIR con Euler (10)–(12) o RK4. Pura: sin DOM ni estado global. */
export function simulate(p: SirParams): SirSeries {
  const { N, beta, gamma, h, method } = p
  const steps = Math.round(p.days / h)
  const t = new Float64Array(steps + 1)
  const S = new Float64Array(steps + 1)
  const I = new Float64Array(steps + 1)
  const R = new Float64Array(steps + 1)
  S[0] = p.S0
  I[0] = p.I0
  R[0] = p.R0

  for (let n = 0; n < steps; n++) {
    const s = S[n]!, i = I[n]!, r = R[n]!
    let d: State
    if (method === 'euler') {
      d = rhs(s, i, beta, gamma, N)
    } else {
      const k1 = rhs(s, i, beta, gamma, N)
      const k2 = rhs(s + (h / 2) * k1[0], i + (h / 2) * k1[1], beta, gamma, N)
      const k3 = rhs(s + (h / 2) * k2[0], i + (h / 2) * k2[1], beta, gamma, N)
      const k4 = rhs(s + h * k3[0], i + h * k3[1], beta, gamma, N)
      d = [0, 1, 2].map((c) => (k1[c]! + 2 * k2[c]! + 2 * k3[c]! + k4[c]!) / 6) as State
    }
    t[n + 1] = (n + 1) * h
    S[n + 1] = s + h * d[0]
    I[n + 1] = i + h * d[1]
    R[n + 1] = r + h * d[2]
  }
  return { t, S, I, R }
}
