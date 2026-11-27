import { useEffect, useMemo, useRef } from 'react'
import { maxErrorI, reference } from '../solver/compare'
import { useSim } from '../store/sim'
import { CSS } from '../stage/palette'

const PAD = { l: 46, r: 18, t: 28, b: 30 }
const f = (v: number) => v.toFixed(2).replace('.', ',')

/** I(t) del método elegido sobre la referencia RK4 h=0,1, con el error máximo cuantificado. */
export function CompareView() {
  const series = useSim((s) => s.series)
  const params = useSim((s) => s.params)
  const ref = useRef<HTMLCanvasElement>(null)
  const cmp = useMemo(() => {
    const r = reference(params)
    return { r, ...maxErrorI(series, r) }
  }, [series, params])
  const same = params.method === 'rk4' && params.h === 0.1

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
      const peak = Math.max(1, ...cmp.r.I, ...series.I)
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
      const line = (t: Float64Array, I: Float64Array, color: string, width: number, dash: number[]) => {
        ctx.beginPath()
        ctx.setLineDash(dash)
        const stride = Math.max(1, Math.floor(t.length / 800))
        for (let n = 0; n < t.length; n += stride) ctx[n === 0 ? 'moveTo' : 'lineTo'](X(t[n]!), Y(I[n]!))
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.stroke()
        ctx.setLineDash([])
      }
      line(cmp.r.t, cmp.r.I, '#ffffff', 1.5, [5, 4])
      line(series.t, series.I, CSS.I, 2.5, [])
      if (!same) {
        const px = X(cmp.day)
        ctx.strokeStyle = 'rgba(255,200,80,0.9)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(px, PAD.t)
        ctx.lineTo(px, h - PAD.b)
        ctx.stroke()
      }
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(cv)
    return () => ro.disconnect()
  }, [series, params, cmp, same])

  return (
    <div className="compare">
      <canvas
        ref={ref}
        className="curves"
        role="img"
        aria-label="Curva de infectados del método elegido frente a la referencia RK4 con paso 0,1"
      />
      <div className="compare-legend">
        <span><i className="sw dash" /> RK4 h = 0,1 (referencia)</span>
        <span><i className="sw" style={{ background: CSS.I }} /> {params.method === 'euler' ? 'Euler' : 'RK4'} h = {f(params.h)}</span>
        <strong className="num">
          {same ? 'Es la referencia: error 0' : `Error máx. en I: ${f(cmp.err)} personas (día ${Math.round(cmp.day)})`}
        </strong>
      </div>
    </div>
  )
}
