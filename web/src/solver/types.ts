export type Method = 'euler' | 'rk4'

export interface SirParams {
  N: number
  S0: number
  I0: number
  R0: number
  beta: number
  gamma: number
  /** paso de integración, en días */
  h: number
  days: number
  method: Method
}

/** Serie temporal: el índice n corresponde al instante t[n] = n·h. */
export interface SirSeries {
  t: Float64Array
  S: Float64Array
  I: Float64Array
  R: Float64Array
}

export interface SirMetrics {
  R0: number
  /** número efectivo inicial: β/γ · S0/N */
  Re: number
  /** día del máximo de I; null si I nunca crece (no hay pico) */
  peakDay: number | null
  peakI: number
  SAtPeak: number
  Sinf: number
  Rinf: number
  /** contagiados durante el brote: R(final) − R(0) */
  totalInfected: number
  /** umbral de inmunidad colectiva: 1 − 1/R0 */
  herdThreshold: number
}
