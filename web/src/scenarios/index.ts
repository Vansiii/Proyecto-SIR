import type { Method, SirParams } from '../solver/types'

/** Escenario = datos puros. p = fracción vacunada al inicio. */
export interface Scenario {
  id: string
  label: string
  beta: number
  gamma: number
  p: number
}

export const SCENARIOS: readonly Scenario[] = [
  { id: 'base', label: 'Base', beta: 0.3, gamma: 0.1, p: 0 },
  { id: 'beta-020', label: 'β 0,20', beta: 0.2, gamma: 0.1, p: 0 },
  { id: 'beta-040', label: 'β 0,40', beta: 0.4, gamma: 0.1, p: 0 },
  { id: 'beta-050', label: 'β 0,50', beta: 0.5, gamma: 0.1, p: 0 },
  { id: 'gamma-015', label: 'γ 0,15', beta: 0.3, gamma: 0.15, p: 0 },
  { id: 'gamma-025', label: 'γ 0,25', beta: 0.3, gamma: 0.25, p: 0 },
  { id: 'vac-40', label: 'Vacunación 40 %', beta: 0.3, gamma: 0.1, p: 0.4 },
  { id: 'vac-60', label: 'Vacunación 60 %', beta: 0.3, gamma: 0.1, p: 0.6 },
  { id: 'vac-70', label: 'Vacunación 70 %', beta: 0.3, gamma: 0.1, p: 0.7 },
  { id: 'sarampion', label: 'Sarampión (ℛ₀=15)', beta: 1.5, gamma: 0.1, p: 0 },
]

/** Parámetros del solver (N=1000, I0=1, RK4 h=0,1, 160 días) con fracción p vacunada: S0=999(1−p), R0=999p. */
export function paramsFor(
  s: Pick<Scenario, 'beta' | 'gamma' | 'p'> & { method?: Method; h?: number },
): SirParams {
  return {
    N: 1000, S0: 999 * (1 - s.p), I0: 1, R0: 999 * s.p,
    beta: s.beta, gamma: s.gamma, h: s.h ?? 0.1, days: 160, method: s.method ?? 'rk4',
  }
}
