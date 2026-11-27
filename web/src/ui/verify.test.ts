import { describe, expect, it } from 'vitest'
import { BASE } from '../store/sim'
import { SCENARIOS, paramsFor } from '../scenarios'
import { verify } from './verify'

describe('panel de verificación', () => {
  it('caso base: todo ✓ y valores del golden', () => {
    const v = verify(BASE)
    expect(v.every((c) => c.ok)).toBe(true)
    const fs = v.find((c) => c.id === 'final')!
    expect(fs.a).toBeCloseTo(-2.821, 2) // GOLDEN: ln(S∞/S0)
    expect(fs.b).toBeCloseTo(-2.822, 2)
  })
  it.each(SCENARIOS.map((s) => [s.id, s] as const))('escenario %s: todo ✓', (_, s) => {
    for (const c of verify(paramsFor(s))) expect(c.ok, `${c.id}: ${c.a} vs ${c.b}`).toBe(true)
  })
  it('detecta una violación (conservación rota)', () => {
    expect(verify({ ...BASE, I0: 5 }).find((c) => c.id === 'conservation')!.ok).toBe(false)
  })
})
