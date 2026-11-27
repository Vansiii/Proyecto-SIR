import { describe, expect, it } from 'vitest'
import { maxErrorI, reference, stepRows } from './compare'
import { simulate } from './solver'
import type { SirParams } from './types'

const base = (over: Partial<SirParams> = {}): SirParams => ({
  N: 1000, S0: 999, I0: 1, R0: 0, beta: 0.3, gamma: 0.1, h: 0.1, days: 160, method: 'rk4', ...over,
})
const err = (p: SirParams) => maxErrorI(simulate(p), reference(p)).err

describe('error frente a la referencia RK4 h=0,1', () => {
  it('Euler h=1 tiene error > 0 y visible; Euler h=0,01 es menor', () => {
    const e1 = err(base({ method: 'euler', h: 1 }))
    const e001 = err(base({ method: 'euler', h: 0.01 }))
    expect(e1).toBeGreaterThan(1)
    expect(e001).toBeGreaterThan(0)
    expect(e001).toBeLessThan(e1)
  })
  it('RK4 con h=1 es mucho mejor que Euler con h=1', () => {
    expect(err(base({ method: 'rk4', h: 1 }))).toBeLessThan(err(base({ method: 'euler', h: 1 })) / 5)
  })
  it('la referencia contra sí misma da 0', () => {
    expect(err(base())).toBeLessThan(1e-9)
  })
  it('pasos no múltiplos de 0,1 (interpolación) no rompen y dan error finito', () => {
    const e = err(base({ method: 'euler', h: 0.25 }))
    expect(Number.isFinite(e)).toBe(true)
    expect(e).toBeGreaterThan(0)
  })
})

// GOLDEN Tabla 4: Euler h=1, β=0,30, γ=0,10.
describe('tabla paso a paso (Tabla 4)', () => {
  const rows = stepRows(simulate(base({ method: 'euler', h: 1, days: 10 })), 5)
  const golden: [number, number, number, number][] = [
    [0, 999.0, 1.0, 0.0],
    [1, 998.7003, 1.1997, 0.1],
    [2, 998.3409, 1.4392, 0.22],
    [3, 997.9098, 1.7263, 0.3639],
    [4, 997.393, 2.0705, 0.5365],
  ]
  it.each(golden)('n=%i', (n, S, I, R) => {
    const r = rows[n]!
    expect(r.n).toBe(n)
    expect(Math.abs(r.S - S)).toBeLessThan(1e-4)
    expect(Math.abs(r.I - I)).toBeLessThan(1e-4)
    expect(Math.abs(r.R - R)).toBeLessThan(1e-4)
  })
})
