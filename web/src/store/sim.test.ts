import { beforeEach, describe, expect, it } from 'vitest'
import { BASE, dayIndex, useSim } from './sim'

beforeEach(() => useSim.getState().setParams(BASE)) // restaura escenario base y reinicia

describe('store de simulación (02-S1)', () => {
  it('arranca en el escenario base, día 0 y en pausa', () => {
    const s = useSim.getState()
    expect(s.params).toEqual(BASE)
    expect(s.playhead).toBe(0)
    expect(s.playing).toBe(false)
    expect(s.series.I.length).toBe(Math.round(BASE.days / BASE.h) + 1)
  })

  it('cambiar β recalcula la serie y reinicia el playhead', () => {
    const before = useSim.getState().series
    useSim.setState({ playhead: 50 })
    useSim.getState().setParams({ beta: 0.5 })
    const s = useSim.getState()
    expect(s.series).not.toBe(before)
    expect(s.series.I[Math.round(21 / 0.1)]!).toBeGreaterThan(before.I[Math.round(21 / 0.1)]!)
    expect(s.playhead).toBe(0)
  })

  it('advance avanza solo si está reproduciendo y se detiene al final', () => {
    const { advance, play } = useSim.getState()
    advance(1)
    expect(useSim.getState().playhead).toBe(0) // en pausa
    play()
    useSim.getState().setSpeed(10)
    advance(2)
    expect(useSim.getState().playhead).toBeCloseTo(20, 9)
    advance(1000)
    const e = useSim.getState()
    expect(e.playhead).toBe(BASE.days)
    expect(e.playing).toBe(false)
  })

  it('reset vuelve al día 0 y pausa', () => {
    useSim.getState().play()
    useSim.getState().advance(3)
    useSim.getState().reset()
    expect(useSim.getState().playhead).toBe(0)
    expect(useSim.getState().playing).toBe(false)
  })

  it('dayIndex mapea días a índices dentro de la serie', () => {
    expect(dayIndex(useSim.getState().series, 0)).toBe(0)
    expect(dayIndex(useSim.getState().series, 38.4)).toBe(384)
    expect(dayIndex(useSim.getState().series, 1e9)).toBe(useSim.getState().series.t.length - 1)
  })
})
