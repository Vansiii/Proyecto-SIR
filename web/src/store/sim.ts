import { create } from 'zustand'
import { simulate } from '../solver/solver'
import type { Method, SirParams, SirSeries } from '../solver/types'
import { CAPACITY } from '../challenge/score'
import { paramsFor } from '../scenarios'

export const BASE: SirParams = {
  N: 1000, S0: 999, I0: 1, R0: 0, beta: 0.3, gamma: 0.1, h: 0.1, days: 160, method: 'rk4',
}

export interface Model {
  beta: number
  gamma: number
  /** fracción vacunada al inicio */
  p: number
  method: Method
  /** paso de integración, en días */
  h: number
}

export type Mode = 'explore' | 'challenge'

interface SimState {
  mode: Mode
  /** capacidad hospitalaria (solo en modo reto) */
  capacity: number | null
  /** Cambia de modo y deja la simulación en el escenario base, detenida en el día 0. */
  setMode: (m: Mode) => void
  /** valores de los controles (β, γ, p); params se deriva de ellos */
  model: Model
  params: SirParams
  series: SirSeries
  /** día simulado actual (fraccional) */
  playhead: number
  playing: boolean
  /** días simulados por segundo real */
  speed: number
  /** Recalcula la serie y reinicia el playhead (en pausa). */
  setParams: (p: Partial<SirParams>) => void
  /** Cambia β/γ/p, recalcula y reproduce desde el día 0. */
  setModel: (m: Partial<Model>) => void
  play: () => void
  pause: () => void
  reset: () => void
  setSpeed: (s: number) => void
  /** Avanza el playhead dtSeconds reales; el ticker de Pixi lo llama, nunca React. */
  advance: (dtSeconds: number) => void
}

export const useSim = create<SimState>((set, get) => ({
  mode: 'explore',
  capacity: null,
  setMode: (mode) => {
    const model = { beta: BASE.beta, gamma: BASE.gamma, p: 0, method: BASE.method, h: BASE.h }
    const params = paramsFor(model)
    set({ mode, capacity: mode === 'challenge' ? CAPACITY : null, model, params, series: simulate(params), playhead: 0, playing: false })
  },
  model: { beta: BASE.beta, gamma: BASE.gamma, p: 0, method: BASE.method, h: BASE.h },
  params: BASE,
  series: simulate(BASE),
  playhead: 0,
  playing: false,
  speed: 8,
  setParams: (p) => {
    const params = { ...get().params, ...p }
    set({ params, series: simulate(params), playhead: 0, playing: false })
  },
  setModel: (m) => {
    const model = { ...get().model, ...m }
    const params = paramsFor(model)
    set({ model, params, series: simulate(params), playhead: 0, playing: true })
  },
  play: () => set((s) => ({ playing: true, playhead: s.playhead >= s.params.days ? 0 : s.playhead })),
  pause: () => set({ playing: false }),
  reset: () => set({ playhead: 0, playing: false }),
  setSpeed: (speed) => set({ speed }),
  advance: (dt) => {
    const { playing, playhead, speed, params } = get()
    if (!playing) return
    const next = Math.min(params.days, playhead + dt * speed)
    set(next >= params.days ? { playhead: next, playing: false } : { playhead: next })
  },
}))

/** Índice de la serie correspondiente a un día (acotado al rango). */
export function dayIndex(series: SirSeries, day: number): number {
  const h = series.t[1]! - series.t[0]!
  return Math.max(0, Math.min(series.t.length - 1, Math.floor(day / h + 1e-9)))
}
