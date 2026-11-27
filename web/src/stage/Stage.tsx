import { memo, useEffect, useRef } from 'react'
import { Application, Container, Graphics, Particle, ParticleContainer, Sprite, Texture } from 'pixi.js'
import { metrics } from '../solver/metrics'
import { dayIndex, useSim } from '../store/sim'
import { DOTS, I_, R_, S_, assignStates, makeOrder } from './assignStates'
import { COLORS, mix } from './palette'

const SHOW_FPS = new URLSearchParams(location.search).has('fps') // medición en el stand: ?fps
const RINGS = 60
const SCALE = { [S_]: 1, [I_]: 1.45, [R_]: 0.8 } as const
const TINT = { [S_]: COLORS.S, [I_]: COLORS.I, [R_]: COLORS.R } as const
const ALPHA = { [S_]: 0.85, [I_]: 1, [R_]: 0.7 } as const

interface Stats {
  fps: number
  level: number
}
declare global {
  interface Window {
    __sirStats?: Stats
  }
}

function glowTexture(): Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  return Texture.from(c)
}

/** Construye la escena. Todo el estado se lee del store dentro del ticker: React no re-renderiza. */
function build(app: Application): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const dotTex = app.renderer.generateTexture(new Graphics().circle(0, 0, 8).fill(0xffffff))
  const ringTex = app.renderer.generateTexture(new Graphics().circle(0, 0, 32).stroke({ width: 3, color: 0xffffff }))
  const glowTex = glowTexture()

  const glow = new Sprite(glowTex)
  glow.anchor.set(0.5)
  glow.blendMode = 'add'
  const dots = new ParticleContainer({ dynamicProperties: { position: true, scale: true, color: true } })
  const ringLayer = new Container()
  const flash = new Sprite(ringTex)
  flash.anchor.set(0.5)
  flash.blendMode = 'add'
  flash.visible = false
  app.stage.addChild(glow, dots, ringLayer, flash)

  const ps: Particle[] = []
  const bx = new Float32Array(DOTS)
  const by = new Float32Array(DOTS)
  const ph = new Float32Array(DOTS)
  for (let i = 0; i < DOTS; i++) {
    const p = new Particle({ texture: dotTex, anchorX: 0.5, anchorY: 0.5, tint: COLORS.S })
    dots.addParticle(p)
    ps.push(p)
    ph[i] = (i * 2.3999632) % (Math.PI * 2)
  }
  const rings = Array.from({ length: RINGS }, () => {
    const s = new Sprite(ringTex)
    s.anchor.set(0.5)
    s.blendMode = 'add'
    s.visible = false
    s.tint = COLORS.I
    ringLayer.addChild(s)
    return { s, life: 1 }
  })

  let cx = 0
  let cy = 0
  let A = 1
  let dotScale = 1
  const layout = () => {
    cx = app.screen.width / 2
    cy = app.screen.height / 2
    A = Math.min(app.screen.width, app.screen.height) * 0.43 // deja aire para la leyenda y el narrador
    dotScale = (A * 0.017) / 8
    for (let i = 0; i < DOTS; i++) {
      const rad = A * Math.sqrt((i + 0.5) / DOTS) // girasol: reparto uniforme en el disco
      const th = i * 2.3999632
      bx[i] = cx + rad * Math.cos(th)
      by[i] = cy + rad * Math.sin(th)
    }
    glow.position.set(cx, cy)
    glow.width = glow.height = A * 3.4
  }
  layout()
  app.renderer.on('resize', layout)

  const order = makeOrder(DOTS, 20261126)
  const states = new Uint8Array(DOTS)
  const prev = new Uint8Array(DOTS).fill(255) // 255 = sin estado previo
  let prevIdx = -1
  let time = 0
  let level = 0 // 0 completo · 1 sin anillos · 2 sin vibración y resolución 1
  let fpsT = 0
  let fpsFrames = 0
  let warm = 2 // s de calentamiento antes de medir
  let fpsMin = Infinity
  let fpsSum = 0
  let fpsN = 0
  const overlay = SHOW_FPS ? document.createElement('div') : null
  if (overlay) {
    overlay.className = 'fps'
    app.canvas.parentElement?.appendChild(overlay)
  }
  let flashLife = 1
  let cached: { series: unknown; maxI: number; peakIdx: number } = { series: null, maxI: 1, peakIdx: -1 }

  const tick = (tk: { deltaMS: number }) => {
    const dt = Math.min(tk.deltaMS / 1000, 0.1)
    time += dt
    useSim.getState().advance(dt)
    const { series, params, playhead } = useSim.getState()
    if (cached.series !== series) {
      const m = metrics(series, params)
      cached = {
        series,
        maxI: Math.max(1, m.peakI),
        peakIdx: m.peakDay === null ? -1 : dayIndex(series, m.peakDay),
      }
    }
    const idx = dayIndex(series, playhead)
    assignStates(series, params.N, idx, order, states)
    const forward = prevIdx >= 0 && idx >= prevIdx
    const canRing = forward && !reduce && level === 0
    const jitter = !reduce && level < 2
    let spawned = 0

    for (let i = 0; i < DOTS; i++) {
      const st = states[i] as 0 | 1 | 2
      const p = ps[i]!
      if (st !== prev[i]) {
        p.tint = TINT[st]
        p.alpha = ALPHA[st]
        if (canRing && st === I_ && prev[i] === S_ && spawned < 4) {
          const r = rings.find((q) => q.life >= 1)
          if (r) {
            r.life = 0
            r.s.visible = true
            r.s.position.set(bx[i]!, by[i]!)
            spawned++
          }
        }
      }
      const amp = jitter ? (st === I_ ? A * 0.012 : st === S_ ? A * 0.003 : 0) : 0
      const w = time * (st === I_ ? 5 : 1.2) + ph[i]!
      p.x = bx[i]! + Math.sin(w) * amp
      p.y = by[i]! + Math.cos(w * 1.31) * amp
      const pulse = st === I_ && jitter ? 1 + 0.18 * Math.sin(time * 6 + ph[i]!) : 1
      p.scaleX = p.scaleY = dotScale * SCALE[st] * pulse
    }
    prev.set(states)

    for (const r of rings) {
      if (r.life >= 1) continue
      r.life = Math.min(1, r.life + dt / 0.9)
      r.s.scale.set(dotScale * 0.9 + (A * 0.09 * r.life) / 32)
      r.s.alpha = Math.pow(1 - r.life, 1.6) * 0.9
      if (r.life >= 1) r.s.visible = false
    }

    const iFrac = series.I[idx]! / cached.maxI
    const cold = (params.beta / params.gamma) * (params.S0 / params.N) < 1 // ℛₑ<1: tono frío-verde
    glow.tint = mix(cold ? COLORS.R : COLORS.S, COLORS.I, iFrac)
    glow.alpha = reduce ? 0.3 : (0.1 + 0.5 * iFrac) * (1 + 0.06 * Math.sin(time * 3))

    if (forward && !reduce && cached.peakIdx > 0 && prevIdx < cached.peakIdx && idx >= cached.peakIdx) flashLife = 0
    if (flashLife < 1) {
      flashLife = Math.min(1, flashLife + dt / 1.3)
      flash.visible = true
      flash.position.set(cx, cy)
      flash.tint = 0xff8aa0
      flash.scale.set((A * 1.25 * flashLife + 4) / 32)
      flash.alpha = Math.pow(1 - flashLife, 1.4)
      if (flashLife >= 1) flash.visible = false
    }
    prevIdx = idx

    // Degradación automática: si el fps medio cae bajo 45, apaga efectos costosos (motion-perf).
    fpsT += dt
    fpsFrames++
    if (fpsT >= 1) {
      const fps = fpsFrames / fpsT
      fpsT = 0
      fpsFrames = 0
      if (warm > 0) warm -= 1
      else {
        fpsMin = Math.min(fpsMin, fps)
        fpsSum += fps
        fpsN++
      }
      if (warm <= 0 && fps < 45 && level < 2) {
        level++
        ringLayer.visible = level === 0
        if (level === 2) app.renderer.resolution = 1
      }
      if (import.meta.env.DEV || SHOW_FPS) window.__sirStats = { fps, level }
      if (overlay && fpsN) overlay.textContent = `fps ${fps.toFixed(0)} · mín ${fpsMin.toFixed(0)} · medio ${(fpsSum / fpsN).toFixed(0)} · nivel ${level} · ${fpsN} s`
    }
  }
  app.ticker.add(tick)

  return () => {
    overlay?.remove()
    app.ticker.remove(tick)
    app.renderer.off('resize', layout)
    // Texturas primero (el renderer aún vive); la app después, sin tocar texturas ya destruidas.
    dotTex.destroy(true)
    ringTex.destroy(true)
    glowTex.destroy(true)
    app.destroy(true, { children: true })
  }
}

export const Stage = memo(function Stage() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current!
    let disposed = false
    let teardown = () => {}
    const app = new Application()
    void app
      .init({
        resizeTo: el,
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      })
      .then(() => {
        if (disposed) {
          app.destroy(true, { children: true, texture: true })
          return
        }
        el.appendChild(app.canvas)
        teardown = build(app)
      })
      .catch(() => {
        if (!disposed) el.textContent = 'No se pudo iniciar los gráficos (WebGL). Pruebe otro navegador.'
      })
    return () => {
      disposed = true
      teardown()
    }
  }, [])
  return (
    <div
      ref={host}
      className="stage"
      role="img"
      aria-label="Población de 1000 puntos: azul susceptibles, rojo infectados, verde recuperados"
    />
  )
})
