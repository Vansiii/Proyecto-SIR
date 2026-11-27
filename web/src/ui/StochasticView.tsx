import { useEffect, useMemo, useRef, useState } from 'react'
import { reference } from '../solver/compare'
import { stochastic } from '../solver/stochastic'
import { CSS } from '../stage/palette'
import { useSim } from '../store/sim'

const RUNS = 20
const PAD = { l: 46, r: 18, t: 16, b: 30 }
/** Una corrida con menos contagiados que esto se considera extinción temprana. */
const EXTINCT_BELOW = 50

/** 20 corridas aleatorias de I(t) sobre la curva determinista: el modelo es el comportamiento promedio. */
export function StochasticView() {
  const params = useSim((s) => s.params)
  const [batch, setBatch] = useState(1)
  const ref = useRef<HTMLCanvasElement>(null)
  const data = useMemo(() => {
    const p = { ...params, h: 1 }
    const runs = Array.from({ length: RUNS }, (_, k) => {
      const s = stochastic(p, batch * 1000 + k)
      return { s, extinct: s.R[s.R.length - 1]! - p.R0 < EXTINCT_BELOW }
    })
    return { runs, det: reference(params) }
  }, [params, batch])
  const extinct = data.runs.filter((r) => r.extinct).length

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const draw = () => {
      const b = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(b.width * dpr)
      cv.height = Math.round(b.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const w = b.width
      const h = b.height
      let peak = 1
      for (const r of data.runs) for (const v of r.s.I) peak = Math.max(peak, v)
      for (const v of data.det.I) peak = Math.max(peak, v)
      const X = (d: number) => PAD.l + (d / params.days) * (w - PAD.l - PAD.r)
      const Y = (v: number) => h - PAD.b - (v / peak) * (h - PAD.t - PAD.b)
      ctx.clearRect(0, 0, w, h)
      ctx.font = '11px ui-monospace, Consolas, monospace'
      ctx.fillStyle = 'rgba(180,195,225,0.65)'
      ctx.strokeStyle = 'rgba(140,160,200,0.14)'
      ctx.textAlign = 'right'
      for (let k = 0; k <= 4; k++) {
        const v = (peak * k) / 4
        ctx.beginPath()
        ctx.moveTo(PAD.l, Y(v))
        ctx.lineTo(w - PAD.r, Y(v))
        ctx.stroke()
        ctx.fillText(String(Math.round(v)), PAD.l - 8, Y(v) + 4)
      }
      ctx.textAlign = 'center'
      for (let d = 0; d <= params.days; d += 20) ctx.fillText(String(d), X(d), h - PAD.b + 16)
      for (const r of data.runs) {
        ctx.beginPath()
        for (let n = 0; n < r.s.t.length; n++) ctx[n === 0 ? 'moveTo' : 'lineTo'](X(r.s.t[n]!), Y(r.s.I[n]!))
        ctx.strokeStyle = r.extinct ? 'rgba(255,200,80,0.9)' : 'rgba(255,59,92,0.4)'
        ctx.lineWidth = r.extinct ? 2 : 1.2
        ctx.stroke()
      }
      ctx.beginPath()
      const st = Math.max(1, Math.floor(data.det.t.length / 800))
      for (let n = 0; n < data.det.t.length; n += st) ctx[n === 0 ? 'moveTo' : 'lineTo'](X(data.det.t[n]!), Y(data.det.I[n]!))
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2.5
      ctx.stroke()
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(cv)
    return () => ro.disconnect()
  }, [data, params.days])

  return (
    <div className="compare">
      <canvas
        ref={ref}
        className="curves"
        role="img"
        aria-label={`${RUNS} corridas aleatorias de infectados sobre la curva determinista; ${extinct} se extinguieron`}
      />
      <div className="compare-legend">
        <strong>Modo estocástico</strong>
        <span><i className="sw" style={{ background: '#fff' }} /> Modelo determinista (RK4)</span>
        <span><i className="sw" style={{ background: CSS.I }} /> {RUNS} corridas al azar</span>
        <span><i className="sw" style={{ background: '#ffc850' }} /> Extinción temprana: {extinct} de {RUNS}</span>
        <button type="button" className="ghost tab" onClick={() => setBatch((b) => b + 1)}>
          Nuevas corridas
        </button>
      </div>
      <p className="why">
        Con pocos casos iniciales el azar importa: algunos brotes no despegan. Las ecuaciones describen el comportamiento promedio de los que sí despegan.
      </p>
    </div>
  )
}
