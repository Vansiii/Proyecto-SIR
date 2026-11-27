import { memo, useEffect, useRef } from 'react'
import type { Ref } from 'react'
import { dayIndex, useSim } from '../store/sim'
import { stateCounts } from './assignStates'
import { CSS } from './palette'

/** Leyenda con conteos en vivo. Escribe en el DOM directamente: cero re-renders por frame. */
export const Hud = memo(function Hud() {
  const day = useRef<HTMLSpanElement>(null)
  const s = useRef<HTMLElement>(null)
  const i = useRef<HTMLElement>(null)
  const r = useRef<HTMLElement>(null)
  useEffect(() => {
    const paint = () => {
      const { series, params, playhead } = useSim.getState()
      const n = dayIndex(series, playhead)
      const c = stateCounts(series.S[n]!, series.I[n]!, series.R[n]!, params.N)
      const set = (el: HTMLElement | null, v: string) => {
        if (el && el.textContent !== v) el.textContent = v
      }
      set(day.current, String(Math.floor(playhead)))
      set(s.current, String(c.nS))
      set(i.current, String(c.nI))
      set(r.current, String(c.nR))
    }
    paint()
    return useSim.subscribe(paint)
  }, [])
  const item = (label: string, color: string, ref: Ref<HTMLElement>, shape: string) => (
    <li>
      <span className={`dot ${shape}`} style={{ background: color }} aria-hidden="true" />
      <span className="lbl">{label}</span>
      <strong ref={ref} className="num">
        0
      </strong>
    </li>
  )
  return (
    <div className="hud">
      <div className="day">
        Día{' '}
        <span ref={day} className="num">
          0
        </span>
      </div>
      <ul aria-label="Conteo de personas por estado">
        {item('Susceptibles', CSS.S, s, 'sm')}
        {item('Infectados', CSS.I, i, 'lg')}
        {item('Recuperados', CSS.R, r, 'xs')}
      </ul>
    </div>
  )
})
