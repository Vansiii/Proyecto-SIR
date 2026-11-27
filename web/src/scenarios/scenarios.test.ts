import { describe, expect, it } from 'vitest'
import { metrics } from '../solver/metrics'
import { simulate } from '../solver/solver'
import { SCENARIOS, paramsFor } from './index'

// Valores de referencia: docs/GOLDEN.md, Tablas 6 y 7 (copiados del informe).
const T6: [string, number, number, number, number][] = [
  ['beta-020', 68, 154, 797, 2],
  ['base', 38, 301, 941, 3],
  ['beta-040', 27, 404, 980, 4],
  ['beta-050', 21, 478, 993, 5],
  ['gamma-015', 45, 154, 797, 2],
  ['gamma-025', 81, 16, 318, 1.2],
]
const T7: [string, number | null, number, number, number][] = [
  ['vac-40', 74, 72, 441, 1.8],
  ['vac-60', 153, 7, 130, 1.2],
  ['vac-70', null, 1, 9, 0.9],
]
const get = (id: string) => SCENARIOS.find((s) => s.id === id)!

function run(id: string) {
  const p = paramsFor(get(id))
  const m = metrics(simulate(p), p)
  // el total se mide con horizonte largo: con 160 días los brotes lentos no han terminado
  const long = { ...p, days: 1000 }
  return { m, total: metrics(simulate(long), long).totalInfected }
}

describe('escenarios vs golden', () => {
  it.each(T6)('Tabla 6 · %s', (id, day, maxI, total, r0) => {
    const { m, total: tot } = run(id)
    expect(Math.abs(m.peakDay! - day)).toBeLessThanOrEqual(1)
    expect(Math.round(m.peakI)).toBe(maxI)
    expect(Math.round(tot)).toBe(total)
    expect(m.R0).toBeCloseTo(r0, 9)
  })
  it.each(T7)('Tabla 7 · %s', (id, day, maxI, total, re) => {
    const { m, total: tot } = run(id)
    if (day === null) expect(m.peakDay).toBeNull()
    else expect(Math.abs(m.peakDay! - day)).toBeLessThanOrEqual(1)
    // ±1 solo en la celda p=40 % del informe (72) vs 71,47 del solver (tarea 01, hallazgo C); el resto exacto
    if (id === 'vac-40') expect(Math.abs(m.peakI - maxI)).toBeLessThanOrEqual(1)
    else expect(Math.round(m.peakI)).toBe(maxI)
    expect(Math.round(tot)).toBe(total)
    expect(Math.round(m.Re * 10) / 10).toBe(re)
  })
  it('sarampión: R0=15 y umbral ≈ 93 %', () => {
    const p = paramsFor(get('sarampion'))
    expect(metrics(simulate(p), p).R0).toBeCloseTo(15, 9)
    expect(metrics(simulate(p), p).herdThreshold).toBeCloseTo(0.9333, 3)
  })
})
