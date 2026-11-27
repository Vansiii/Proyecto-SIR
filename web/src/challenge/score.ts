import { paramsFor } from '../scenarios'
import type { SirParams, SirSeries } from '../solver/types'

/** Camas disponibles: infectados simultáneos que el sistema soporta (sobre N=1000). Hipotético. */
export const CAPACITY = 150
/** Máxima reducción de contactos que el jugador puede lograr. */
export const MAX_CONTACT_CUT = 0.6
/** β del escenario base y reducción de contactos equivalente a un β dado. */
export const BASE_BETA = 0.3
export const cutFromBeta = (beta: number) => 1 - beta / BASE_BETA

export interface Levers {
  /** cobertura de vacunación */
  p: number
  /** reducción de contactos: β' = β·(1−c) */
  c: number
}

export interface Score {
  passed: boolean
  peakI: number
  /** capacidad − pico (negativo = se desbordó) */
  margin: number
  total: number
}

/** Parámetros del reto: escenario base con β reducido por contactos y fracción vacunada p. */
export function challengeParams({ p, c }: Levers): SirParams {
  return paramsFor({ beta: BASE_BETA * (1 - c), gamma: 0.1, p })
}

/** Resultado puro: se gana si el pico de infectados no supera la capacidad. */
export function score(s: SirSeries, capacity: number, lev: Levers): Score {
  void lev // las palancas ya están en la serie; se aceptan para que el contrato quede explícito
  let peakI = 0
  for (let n = 0; n < s.I.length; n++) peakI = Math.max(peakI, s.I[n]!)
  const last = s.R.length - 1
  return { passed: peakI <= capacity, peakI, margin: capacity - peakI, total: s.R[last]! - s.R[0]! }
}
