import { describe, expect, it } from 'vitest'
import { simulate } from './solver'
import { stochastic } from './stochastic'
import type { SirParams } from './types'

const base: SirParams = { N: 1000, S0: 999, I0: 1, R0: 0, beta: 0.3, gamma: 0.1, h: 1, days: 160, method: 'euler' }

describe('modo estocástico', () => {
  it('misma semilla, misma corrida; otra semilla, otra corrida', () => {
    const a = stochastic(base, 7)
    const b = stochastic(base, 7)
    expect(Array.from(a.I)).toEqual(Array.from(b.I))
    expect(Array.from(stochastic(base, 8).I)).not.toEqual(Array.from(a.I))
  })
  it('conserva S+I+R=N exacto con enteros en cada paso', () => {
    let bad = 0
    for (let seed = 1; seed <= 20; seed++) {
      const s = stochastic(base, seed)
      for (let n = 0; n < s.t.length; n++) {
        if (s.S[n]! + s.I[n]! + s.R[n]! !== 1000 || !Number.isInteger(s.I[n]!) || s.S[n]! < 0) bad++
      }
    }
    expect(bad).toBe(0)
  })
  it('estado inicial = parámetros', () => {
    const s = stochastic(base, 1)
    expect([s.S[0], s.I[0], s.R[0]]).toEqual([999, 1, 0])
  })
  // Tolerancias documentadas (300 corridas, I0=1, ℛ₀=3):
  // · extinción temprana: para esta cadena discreta (h=1) el punto fijo del proceso de ramificación da ≈0,285
  //   (no 1/ℛ₀=1/3, que es el límite continuo); 3000 corridas medidas por el verificador: 0,275. Tolerancia ±0,07;
  // · en los brotes mayores el total final ≈ determinista (941), ±5 %.
  it('extinción ≈ 0,28 y brotes mayores cerca del modelo determinista', () => {
    const det = simulate({ ...base, method: 'rk4', h: 0.1, days: 1000 })
    const detTotal = det.R[det.R.length - 1]!
    let ext = 0
    const majors: number[] = []
    const RUNS = 300
    for (let seed = 1; seed <= RUNS; seed++) {
      const s = stochastic({ ...base, days: 400 }, seed)
      const total = s.R[s.R.length - 1]!
      if (total < 50) ext++
      else majors.push(total)
    }
    expect(Math.abs(ext / RUNS - 0.28)).toBeLessThan(0.07)
    const mean = majors.reduce((a, b) => a + b, 0) / majors.length
    expect(Math.abs(mean - detTotal) / detTotal).toBeLessThan(0.05)
  })
})
