import { memo, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { dayIndex, useSim } from '../store/sim'
import { stateCounts } from './assignStates'
import { CSS } from './palette'

const ITEMS = [
  { k: 'S', label: 'Susceptibles', hint: 'pueden contagiarse', color: CSS.S, shape: 'sm' },
  { k: 'I', label: 'Infectados', hint: 'contagian', color: CSS.I, shape: 'lg' },
  { k: 'R', label: 'Recuperados', hint: 'inmunes', color: CSS.R, shape: 'xs' },
] as const

/** Leyenda con conteos, porcentajes y barra de proporciones. Escribe en el DOM: cero re-renders por frame. */
export const Hud = memo(function Hud() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current!
    const q = (s: string) => el.querySelector<HTMLElement>(s)!
    const nodes = ITEMS.map(({ k }) => ({ n: q(`[data-n=${k}]`), p: q(`[data-p=${k}]`), bar: q(`[data-bar=${k}]`) }))
    const beds = q('.beds')
    const bedsN = q('[data-beds]')
    const set = (e: HTMLElement, v: string) => {
      if (e.textContent !== v) e.textContent = v
    }
    const paint = () => {
      const { series, params, playhead, capacity } = useSim.getState()
      const n = dayIndex(series, playhead)
      const c = stateCounts(series.S[n]!, series.I[n]!, series.R[n]!, params.N)
      const vals = [c.nS, c.nI, c.nR]
      nodes.forEach((d, j) => {
        const v = vals[j]!
        set(d.n, String(v))
        set(d.p, `${Math.round((v / params.N) * 100)} %`)
        d.bar.style.flexGrow = String(v)
      })
      beds.hidden = capacity === null
      if (capacity !== null) {
        set(bedsN, `${c.nI} / ${capacity}`)
        beds.classList.toggle('over', series.I[n]! > capacity)
      }
    }
    paint()
    return useSim.subscribe(paint)
  }, [])
  return (
    <div className="hud" ref={root}>
      <ul aria-label="Personas por estado">
        {ITEMS.map((it) => (
          <li key={it.k} style={{ '--c': it.color } as CSSProperties}>
            <span className={`dot ${it.shape}`} aria-hidden="true" />
            <span className="hud-txt">
              <span className="lbl">{it.label}</span>
              <span className="sub">{it.hint}</span>
            </span>
            <strong className="num" data-n={it.k}>0</strong>
            <span className="pct num" data-p={it.k}>0 %</span>
          </li>
        ))}
      </ul>
      <div className="ratio" aria-hidden="true">
        {ITEMS.map((it) => (
          <i key={it.k} data-bar={it.k} style={{ background: it.color }} />
        ))}
      </div>
      <p className="beds" hidden>
        Camas ocupadas <strong className="num" data-beds>0</strong>
      </p>
    </div>
  )
})
