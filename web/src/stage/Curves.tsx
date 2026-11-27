import { memo, useEffect, useRef } from 'react'
import { metrics } from '../solver/metrics'
import { dayIndex, useSim } from '../store/sim'
import { CSS } from './palette'

const PAD = { l: 46, r: 18, t: 18, b: 34 }

/** Curvas S(t), I(t), R(t) en Canvas 2D; se dibujan hasta el playhead. Sin estado de React. */
export const Curves = memo(function Curves() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let w = 0
    let h = 0
    let dpr = 1
    let dirty = true
    let drawnSeries: unknown = null
    let drawnCap: number | null = null
    const resize = () => {
      const r = cv.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      dirty = true
    }
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()

    let seriesRef: unknown = null
    let peak: { day: number | null; I: number } = { day: null, I: 0 }
    let lastPlayhead = 0
    let flashAt = -1

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const { series, params, playhead } = useSim.getState()
      if (seriesRef !== series) {
        seriesRef = series
        const m = metrics(series, params)
        peak = { day: m.peakDay, I: m.peakI }
        lastPlayhead = 0
        flashAt = -1
      }
      if (!reduce && peak.day !== null && lastPlayhead < peak.day && playhead >= peak.day) flashAt = now
      const cap = useSim.getState().capacity
      const over = cap !== null && useSim.getState().playing && series.I[dayIndex(series, playhead)]! > cap
      const animating = (flashAt >= 0 && now - flashAt < 1100) || over
      // Solo redibuja si cambió algo (pausa = cero trabajo, deja el hilo libre para Pixi).
      if (!dirty && !animating && playhead === lastPlayhead && series === drawnSeries && cap === drawnCap) return
      drawnCap = cap
      dirty = false
      drawnSeries = series
      lastPlayhead = playhead

      const iw = w - PAD.l - PAD.r
      const ih = h - PAD.t - PAD.b
      const X = (d: number) => PAD.l + (d / params.days) * iw
      const Y = (v: number) => PAD.t + ih - (v / params.N) * ih
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.font = '11px ui-monospace, Consolas, monospace'

      // rejilla y ejes
      ctx.lineWidth = 1
      ctx.fillStyle = 'rgba(180,195,225,0.65)'
      ctx.textAlign = 'right'
      for (let k = 0; k <= 4; k++) {
        const v = (params.N * k) / 4
        ctx.strokeStyle = 'rgba(140,160,200,0.14)'
        ctx.beginPath()
        ctx.moveTo(PAD.l, Y(v))
        ctx.lineTo(w - PAD.r, Y(v))
        ctx.stroke()
        ctx.fillText(String(Math.round(v)), PAD.l - 8, Y(v) + 4)
      }
      ctx.textAlign = 'center'
      const step = params.days > 200 ? 50 : 20
      for (let d = 0; d <= params.days; d += step) ctx.fillText(String(d), X(d), h - PAD.b + 18)
      ctx.fillText('días', w - PAD.r - 12, h - 6)

      if (cap !== null) {
        const pulse = over && !reduce ? 0.55 + 0.45 * Math.sin(now / 90) : 0.7
        ctx.strokeStyle = over ? `rgba(255,59,92,${pulse})` : 'rgba(255,200,80,0.75)'
        ctx.lineWidth = over ? 2.5 : 1.5
        ctx.setLineDash([8, 5])
        ctx.beginPath()
        ctx.moveTo(PAD.l, Y(cap))
        ctx.lineTo(w - PAD.r, Y(cap))
        ctx.stroke()
        ctx.setLineDash([])
        ctx.textAlign = 'right'
        ctx.fillStyle = over ? '#ff8a9e' : '#ffd37a'
        ctx.fillText(`Capacidad hospitalaria: ${cap}`, w - PAD.r - 4, Y(cap) - 6)
      }
      const idx = dayIndex(series, playhead)
      const stride = Math.max(1, Math.floor(idx / 500))
      const path = (arr: Float64Array) => {
        ctx.beginPath()
        for (let n = 0; n <= idx; n += stride) ctx[n === 0 ? 'moveTo' : 'lineTo'](X(series.t[n]!), Y(arr[n]!))
        ctx.lineTo(X(series.t[idx]!), Y(arr[idx]!))
      }
      const line = (arr: Float64Array, color: string, width: number, glow: number) => {
        path(arr)
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.lineJoin = 'round'
        ctx.shadowColor = color
        ctx.shadowBlur = reduce ? 0 : glow
        ctx.stroke()
        ctx.shadowBlur = 0
      }
      // área bajo I(t)
      path(series.I)
      ctx.lineTo(X(series.t[idx]!), Y(0))
      ctx.lineTo(X(0), Y(0))
      ctx.closePath()
      const grad = ctx.createLinearGradient(0, PAD.t, 0, PAD.t + ih)
      grad.addColorStop(0, 'rgba(255,59,92,0.35)')
      grad.addColorStop(1, 'rgba(255,59,92,0)')
      ctx.fillStyle = grad
      ctx.fill()
      line(series.S, CSS.S, 2, 8)
      line(series.R, CSS.R, 2, 8)
      line(series.I, CSS.I, 3, 16)

      // cabezal y puntos actuales
      const hx = X(series.t[idx]!)
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 4])
      ctx.beginPath()
      ctx.moveTo(hx, PAD.t)
      ctx.lineTo(hx, PAD.t + ih)
      ctx.stroke()
      ctx.setLineDash([])
      for (const [arr, c] of [
        [series.S, CSS.S],
        [series.I, CSS.I],
        [series.R, CSS.R],
      ] as const) {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.arc(hx, Y(arr[idx]!), 4, 0, Math.PI * 2)
        ctx.fill()
      }

      // marcador del pico
      if (peak.day !== null && playhead >= peak.day) {
        const px = X(peak.day)
        const py = Y(peak.I)
        const age = flashAt < 0 ? 1 : Math.min(1, (now - flashAt) / 1100)
        if (age < 1) {
          ctx.strokeStyle = `rgba(255,138,160,${1 - age})`
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(px, py, 6 + age * 38, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(px, py, 5, 0, Math.PI * 2)
        ctx.fill()
        const left = px > w * 0.6
        ctx.textAlign = left ? 'right' : 'left'
        ctx.fillStyle = '#ffd5dd'
        ctx.font = '600 12px ui-monospace, Consolas, monospace'
        ctx.fillText(`Pico: día ${Math.round(peak.day)} · ${Math.round(peak.I)} infectados`, px + (left ? -12 : 12), py - 10)
      }
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])
  return (
    <canvas
      ref={ref}
      className="curves"
      role="img"
      aria-label="Gráfica de susceptibles, infectados y recuperados en función de los días"
    />
  )
})
