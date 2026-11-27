import { describe, expect, it } from 'vitest'
import { simulate } from '../solver/solver'
import type { SirParams } from '../solver/types'
import { DOTS, S_, I_, R_, assignStates, makeOrder, stateCounts } from './assignStates'

const base: SirParams = { N: 1000, S0: 999, I0: 1, R0: 0, beta: 0.3, gamma: 0.1, h: 0.1, days: 160, method: 'rk4' }
const series = simulate(base)
const order = makeOrder(DOTS, 1234)

const count = (a: Uint8Array) => [0, 1, 2].map((s) => a.filter((x) => x === s).length)

describe('assignStates (02-S3)', () => {
  it('makeOrder es una permutación de 0..999 y es determinista', () => {
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: DOTS }, (_, i) => i))
    expect(makeOrder(DOTS, 1234)).toEqual(order)
    expect(makeOrder(DOTS, 99)).not.toEqual(order)
  })

  it('siempre suma 1000 y cada conteo está a ≤1 del valor del modelo', () => {
    const out = new Uint8Array(DOTS)
    for (let n = 0; n < series.t.length; n += 25) {
      assignStates(series, base.N, n, order, out)
      const [nS, nI, nR] = count(out) as [number, number, number]
      expect(nS + nI + nR).toBe(DOTS)
      expect(Math.abs(nS - series.S[n]!)).toBeLessThanOrEqual(1)
      expect(Math.abs(nI - series.I[n]!)).toBeLessThanOrEqual(1)
      expect(Math.abs(nR - series.R[n]!)).toBeLessThanOrEqual(1)
    }
  })

  it('día 0: exactamente 1 infectado y 999 susceptibles', () => {
    const out = new Uint8Array(DOTS)
    assignStates(series, base.N, 0, order, out)
    expect(count(out)).toEqual([999, 1, 0])
  })

  it('cada punto solo transiciona S→I→R (monótono) al avanzar el tiempo', () => {
    const prev = new Uint8Array(DOTS)
    const cur = new Uint8Array(DOTS)
    assignStates(series, base.N, 0, order, prev)
    let retrocesos = 0
    for (let n = 1; n < series.t.length; n++) {
      assignStates(series, base.N, n, order, cur)
      for (let i = 0; i < DOTS; i++) if (cur[i]! < prev[i]!) retrocesos++
      prev.set(cur)
    }
    expect(retrocesos).toBe(0)
  })

  it('con vacunación los vacunados empiezan en R (p=40 %)', () => {
    const p = 0.4
    const vs = simulate({ ...base, S0: 999 * (1 - p), R0: 999 * p })
    const out = new Uint8Array(DOTS)
    assignStates(vs, base.N, 0, order, out)
    expect(count(out)[R_]).toBe(Math.round(999 * p))
  })

  it('stateCounts es consistente y está acotado', () => {
    expect(stateCounts(999, 1, 0, 1000)).toEqual({ nS: 999, nI: 1, nR: 0 })
    const c = stateCounts(0, 0, 1000.0000001, 1000)
    expect(c.nS + c.nI + c.nR).toBe(DOTS)
    expect(S_).toBe(0)
    expect(I_).toBe(1)
  })
})
