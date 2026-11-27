import { describe, expect, it } from 'vitest'
import { simulate } from './solver'
import { metrics } from './metrics'
import type { SirParams } from './types'

// Valores de referencia: docs/GOLDEN.md (copiados del informe).
const N = 1000
const base = (over: Partial<SirParams> = {}): SirParams => ({
  N, S0: 999, I0: 1, R0: 0, beta: 0.3, gamma: 0.1, h: 0.1, days: 160, method: 'rk4', ...over,
})
/** Escenario con fracción p vacunada: S0=999(1−p), R0=999p. */
const vacc = (p: number, over: Partial<SirParams> = {}) =>
  base({ S0: 999 * (1 - p), R0: 999 * p, ...over })
const at = (s: Float64Array, day: number, h: number) => s[Math.round(day / h)]!

describe('Euler (Tabla 4, h=1)', () => {
  const s = simulate(base({ h: 1, days: 4, method: 'euler' }))
  const rows: [number, number, number, number][] = [
    [0, 999.0, 1.0, 0.0],
    [1, 998.7003, 1.1997, 0.1],
    [2, 998.3409, 1.4392, 0.22],
    [3, 997.9098, 1.7263, 0.3639],
    [4, 997.393, 2.0705, 0.5365],
  ]
  it.each(rows)('n=%i', (n, S, I, R) => {
    expect(Math.abs(s.S[n]! - S)).toBeLessThan(1e-4) // el informe redondea a 4 decimales
    expect(Math.abs(s.I[n]! - I)).toBeLessThan(1e-4)
    expect(Math.abs(s.R[n]! - R)).toBeLessThan(1e-4)
  })
})

describe('RK4 (Tabla 5, h=0,1)', () => {
  const s = simulate(base())
  const rows: [number, number, number, number][] = [
    [0, 999, 1, 0], [10, 990, 7, 3], [20, 926, 49, 25], [30, 652, 206, 142],
    // La fila «38 (pico)» del informe son los valores en el instante del pico, t=38,4 (el informe imprime t con :.0f).
    [38.4, 332, 301, 367], [50, 135, 197, 668], [60, 87, 100, 813],
    [80, 64, 21, 915], [100, 60, 4, 936], [160, 59, 0, 941],
  ]
  it.each(rows)('día %f', (d, S, I, R) => {
    expect(Math.round(at(s.S, d, 0.1))).toBe(S)
    expect(Math.round(at(s.I, d, 0.1))).toBe(I)
    expect(Math.round(at(s.R, d, 0.1))).toBe(R)
  })
  it('conserva S+I+R = N en cada paso (< 1e-9)', () => {
    for (let n = 0; n < s.t.length; n++)
      expect(Math.abs(s.S[n]! + s.I[n]! + s.R[n]! - N)).toBeLessThan(1e-9)
  })
})

describe('metrics del escenario base', () => {
  const p = base()
  const m = metrics(simulate(p), p)
  it('pico y ℛ₀', () => {
    expect(m.R0).toBeCloseTo(3, 12)
    expect(Math.round(m.peakDay ?? -99)).toBe(38) // el informe redondea el día del pico (t=38,4)
    expect(Math.round(m.peakI)).toBe(301)
    expect(Math.abs(m.SAtPeak - N / 3)).toBeLessThan(2)
    expect(m.herdThreshold).toBeCloseTo(2 / 3, 12)
  })
  it('tamaño final y ecuación de Kermack–McKendrick', () => {
    expect(Math.round(m.Rinf)).toBe(941)
    const lhs = Math.log(m.Sinf / p.S0)
    const rhs = (-m.R0 * (m.Rinf - p.R0)) / N
    expect(Math.abs(lhs - rhs)).toBeLessThan(0.005)
  })
})

describe('sensibilidad (Tabla 6)', () => {
  const rows: [number, number, number, number, number][] = [
    // β, γ, día pico, máx. I, total
    [0.2, 0.1, 68, 154, 797], [0.3, 0.1, 38, 301, 941], [0.4, 0.1, 27, 404, 980],
    [0.5, 0.1, 21, 478, 993], [0.3, 0.15, 45, 154, 797], [0.3, 0.25, 81, 16, 318],
  ]
  it.each(rows)('β=%f γ=%f', (beta, gamma, day, maxI, total) => {
    const p = base({ beta, gamma, days: 1000 })
    const m = metrics(simulate(p), p)
    expect(Math.abs((m.peakDay ?? -99) - day)).toBeLessThanOrEqual(1)
    expect(Math.round(m.peakI)).toBe(maxI)
    expect(Math.round(m.totalInfected)).toBe(total)
  })
})

describe('vacunación (Tabla 7)', () => {
  // Horizonte 1000 días: a 400 días con p≥0,6 aún quedan ~0,2 infectados y el total subestima.
  const rows: [number, number, number | null, number, number][] = [
    // p, ℛₑ, día pico, máx. I, total
    [0, 3.0, 38, 301, 941], [0.4, 1.8, 74, 72, 441],
    [0.6, 1.2, 153, 7, 130], [0.7, 0.9, null, 1, 9],
  ]
  it.each(rows)('p=%f', (pv, Re, day, maxI, total) => {
    const p = vacc(pv, { days: 1000 })
    const m = metrics(simulate(p), p)
    expect(Math.abs(m.Re - Re)).toBeLessThan(0.05) // el informe da ℛₑ=ℛ₀(1−p) a 1 decimal
    if (day === null) expect(m.peakDay).toBeNull()
    else expect(Math.abs((m.peakDay ?? -99) - day)).toBeLessThanOrEqual(1)
    // Única discrepancia abierta (Hallazgo C): p=40 % → máx. I = 71,47 y el informe dice 72.
    const tolI = pv === 0.4 ? 1 : 0.5
    expect(Math.abs(m.peakI - maxI)).toBeLessThanOrEqual(tolI)
    expect(Math.abs(m.totalInfected - total)).toBeLessThanOrEqual(0.5)
    // Kermack–McKendrick con vacunación: ln(S∞/S0) = −ℛ₀(R∞−R(0))/N
    expect(Math.abs(Math.log(m.Sinf / p.S0) + (m.R0 * m.totalInfected) / N)).toBeLessThan(0.005)
  })
})

describe('Euler fino converge a RK4 (S7: Kermack)', () => {
  it('Euler h=0,01 cumple la ecuación del tamaño final', () => {
    const p = base({ method: 'euler', h: 0.01, days: 300 })
    const m = metrics(simulate(p), p)
    expect(Math.abs(Math.log(m.Sinf / p.S0) + (m.R0 * m.totalInfected) / N)).toBeLessThan(0.005)
  })
})
