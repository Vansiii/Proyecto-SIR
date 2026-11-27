import { describe, expect, it } from 'vitest'
import { simulate } from '../solver/solver'
import { CAPACITY, challengeParams, score } from './score'

const run = (p: number, c: number, cap = CAPACITY) => {
  const params = challengeParams({ p, c })
  return score(simulate(params), cap, { p, c })
}

describe('modo reto', () => {
  it('base (p=0, c=0) falla con pico ≈ 301 (GOLDEN)', () => {
    const r = run(0, 0)
    expect(r.passed).toBe(false)
    expect(Math.round(r.peakI)).toBe(301)
    expect(r.margin).toBeCloseTo(CAPACITY - r.peakI, 9)
    expect(r.margin).toBeLessThan(0)
  })
  it('vacunación 70 % pasa', () => {
    const r = run(0.7, 0)
    expect(r.passed).toBe(true)
    expect(r.margin).toBeGreaterThan(0)
  })
  it('reducir contactos baja β: c=0,5 equivale a ℛ₀=1,5 y pasa', () => {
    expect(challengeParams({ p: 0, c: 0.5 }).beta).toBeCloseTo(0.15, 12)
    expect(run(0, 0.5).passed).toBe(true)
  })
  it('regla exacta: gana si peakI ≤ capacidad', () => {
    const { peakI } = run(0, 0)
    expect(run(0, 0, peakI).passed).toBe(true)
    expect(run(0, 0, peakI - 0.01).passed).toBe(false)
  })
  it('total = R(final) − R(0) y crece con la gravedad', () => {
    expect(run(0, 0).total).toBeGreaterThan(run(0.4, 0).total)
  })
})
