import { useEffect, useRef, useState } from 'react'
import { SCENARIOS } from '../scenarios'
import { useSim } from '../store/sim'
import { startKiosk } from './kiosk'

// base → β → vacunación → umbral → sarampión
const CYCLE = ['base', 'beta-040', 'vac-40', 'vac-70', 'sarampion']
  .map((id) => SCENARIOS.find((s) => s.id === id)!)

/** Modo kiosco: pantalla completa y ciclo de escenarios; se detiene al tocar y vuelve tras 30 s. */
export function KioskButton({ auto }: { auto: boolean }) {
  const [on, setOn] = useState(false)
  const k = useRef<ReturnType<typeof startKiosk> | null>(null)

  const stop = () => {
    k.current?.stop()
    k.current = null
    setOn(false)
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  }
  const start = () => {
    const sim = useSim.getState()
    if (sim.mode !== 'explore') sim.setMode('explore')
    void document.documentElement.requestFullscreen?.().catch(() => {})
    k.current = startKiosk({
      steps: CYCLE.length,
      apply: (i) => {
        const { beta, gamma, p } = CYCLE[i]!
        if (useSim.getState().mode !== 'explore') useSim.getState().setMode('explore')
        useSim.getState().setModel({ beta, gamma, p, method: 'rk4', h: 0.1 })
      },
      isDone: () => {
        const s = useSim.getState()
        return s.playhead >= s.params.days
      },
    })
    setOn(true)
  }

  useEffect(() => {
    if (!on) return
    const touch = () => k.current?.interact()
    const esc = (e: KeyboardEvent) => (e.key === 'Escape' ? stop() : touch())
    window.addEventListener('pointerdown', touch)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', touch)
      window.removeEventListener('keydown', esc)
    }
  }, [on])
  useEffect(() => {
    const t = auto ? setTimeout(start, 0) : undefined
    return () => {
      clearTimeout(t)
      k.current?.stop()
    }
  }, [auto])

  return (
    <button type="button" className="ghost" aria-pressed={on} onClick={on ? stop : start}>
      {on ? 'Salir del kiosco' : 'Modo kiosco'}
    </button>
  )
}
