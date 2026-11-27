import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startKiosk } from './kiosk'

describe('kiosco', () => {
  let done = false
  const applied: number[] = []
  const make = () =>
    startKiosk({ steps: 3, apply: (i) => { applied.push(i); done = false }, isDone: () => done, holdMs: 4000, idleMs: 30000, pollMs: 500 })
  beforeEach(() => {
    vi.useFakeTimers()
    applied.length = 0
    done = false
  })
  afterEach(() => vi.useRealTimers())

  it('aplica el primer paso al instante, espera a que termine y rota con pausa', () => {
    make()
    expect(applied).toEqual([0])
    vi.advanceTimersByTime(10_000) // no terminó: no avanza
    expect(applied).toEqual([0])
    done = true
    vi.advanceTimersByTime(500) // detecta el fin
    vi.advanceTimersByTime(3_900) // aún en pausa de 4 s
    expect(applied).toEqual([0])
    vi.advanceTimersByTime(200)
    expect(applied).toEqual([0, 1])
  })
  it('cicla (módulo el número de pasos)', () => {
    make()
    for (let k = 0; k < 3; k++) {
      done = true
      vi.advanceTimersByTime(500 + 4000)
    }
    expect(applied).toEqual([0, 1, 2, 0])
  })
  it('la interacción detiene el ciclo y se reanuda tras 30 s de inactividad', () => {
    const k = make()
    k.interact()
    expect(k.running()).toBe(false)
    done = true
    vi.advanceTimersByTime(29_000)
    expect(applied).toEqual([0]) // sigue detenido
    vi.advanceTimersByTime(1_100)
    expect(k.running()).toBe(true)
    expect(applied).toEqual([0, 1])
  })
  it('una interacción nueva reinicia la cuenta de inactividad', () => {
    const k = make()
    k.interact()
    vi.advanceTimersByTime(20_000)
    k.interact()
    vi.advanceTimersByTime(20_000)
    expect(k.running()).toBe(false)
    vi.advanceTimersByTime(10_100)
    expect(k.running()).toBe(true)
  })
  it('stop() cancela todo, incluso la reanudación pendiente', () => {
    const k = make()
    k.interact()
    k.stop()
    vi.advanceTimersByTime(120_000)
    expect(applied).toEqual([0])
    expect(k.running()).toBe(false)
  })
})
