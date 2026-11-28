import { memo, useEffect, useRef } from 'react'
import { Application, Container, Graphics, Particle, ParticleContainer, Sprite, Text, Texture } from 'pixi.js'
import { metrics } from '../solver/metrics'
import { dayIndex, useSim } from '../store/sim'
import { DOTS, I_, R_, S_, assignStates, makeOrder } from './assignStates'
import { COLORS, FONT, mix } from './palette'

const SHOW_FPS = new URLSearchParams(location.search).has('fps') // medición en el stand: ?fps
const RINGS = 60
const LINKS = 24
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
  const lens = new Graphics() // borde de la lente, retícula, marcas del dial y capacidad (estático)
  const labels = new Container()
  const bars = new Container() // dial: I(t) en barras radiales, una por día
  const dots = new ParticleContainer({ dynamicProperties: { position: true, scale: true, color: true } })
  const links = new Graphics() // arcos de transmisión
  links.blendMode = 'add'
  const ringLayer = new Container()
  const needle = new Sprite(Texture.WHITE)
  needle.anchor.set(0.5, 1)
  needle.alpha = 0.85
  const tip = new Sprite(dotTex)
  tip.anchor.set(0.5)
  const peakMark = new Sprite(dotTex)
  peakMark.anchor.set(0.5)
  const flash = new Sprite(ringTex)
  flash.anchor.set(0.5)
  flash.blendMode = 'add'
  flash.visible = false
  app.stage.addChild(glow, lens, labels, bars, dots, links, ringLayer, needle, tip, peakMark, flash)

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
  // Destellos: I = onda que se expande al contagiarse; R = anillo que se cierra al inmunizarse.
  const rings = Array.from({ length: RINGS }, () => {
    const s = new Sprite(ringTex)
    s.anchor.set(0.5)
    s.blendMode = 'add'
    s.visible = false
    ringLayer.addChild(s)
    return { s, life: 1, kind: I_ as number }
  })
  const arcs = Array.from({ length: LINKS }, () => ({ x1: 0, y1: 0, x2: 0, y2: 0, life: 1 }))
  const barSprites: Sprite[] = []

  let cx = 0
  let cy = 0
  let A = 1 // radio de la muestra
  let r0 = 1 // radio interior del dial
  let barLen = 1 // largo máximo de una barra
  let dotScale = 1
  let ringDays = -1
  let cached = { series: null as unknown, cap: null as number | null, maxI: 1, peakIdx: -1, peakDay: -1, norm: 1, val: new Float32Array(0), over: new Uint8Array(0) }
  const angle = (d: number, days: number) => -Math.PI / 2 + (Math.PI * 2 * d) / days

  /** Lente, retícula, marcas de días, capacidad y geometría del dial. Solo al cambiar tamaño, días o capacidad. */
  const drawStatic = () => {
    const { params, capacity } = useSim.getState()
    const days = params.days
    ringDays = days
    lens.clear()
    lens.circle(cx, cy, A * 1.05).stroke({ width: 1, color: 0xffffff, alpha: 0.16 })
    lens.circle(cx, cy, r0).stroke({ width: 1, color: 0xffffff, alpha: 0.07 })
    const c = A * 0.035
    lens.moveTo(cx - c, cy).lineTo(cx + c, cy).moveTo(cx, cy - c).lineTo(cx, cy + c).stroke({ width: 1, color: 0xffffff, alpha: 0.18 })
    const a = A * 1.05
    for (let k = 0; k < 4; k++) {
      const t = (k * Math.PI) / 2
      lens.moveTo(cx + Math.cos(t) * a, cy + Math.sin(t) * a).lineTo(cx + Math.cos(t) * (a - A * 0.05), cy + Math.sin(t) * (a - A * 0.05))
    }
    lens.stroke({ width: 1, color: 0xffffff, alpha: 0.3 })
    const major = days > 200 ? 50 : 40
    for (let d = 0; d < days; d += 10) {
      const t = angle(d, days)
      const len = d % major === 0 ? A * 0.05 : A * 0.022
      lens.moveTo(cx + Math.cos(t) * (r0 - 3), cy + Math.sin(t) * (r0 - 3)).lineTo(cx + Math.cos(t) * (r0 - 3 - len), cy + Math.sin(t) * (r0 - 3 - len))
    }
    lens.stroke({ width: 1, color: 0xffffff, alpha: 0.28 })
    labels.removeChildren().forEach((t) => t.destroy())
    const fs = Math.max(10, Math.round(A * 0.046))
    for (let d = 0; d < days; d += major) {
      const t = angle(d, days)
      const rr = r0 + barLen + fs * 1.5
      const txt = new Text({ text: d === 0 ? 'día 0' : String(d), style: { fontFamily: FONT.num, fontSize: fs, fill: 0x8a93a2 } })
      txt.anchor.set(0.5)
      txt.position.set(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr)
      labels.addChild(txt)
    }
    if (capacity !== null) {
      const rc = r0 + barLen * Math.min(1, capacity / cached.norm)
      const seg = 96
      for (let k = 0; k < seg; k += 2) {
        const a0 = (Math.PI * 2 * k) / seg
        lens.moveTo(cx + Math.cos(a0) * rc, cy + Math.sin(a0) * rc).arc(cx, cy, rc, a0, a0 + (Math.PI * 2) / seg)
      }
      lens.stroke({ width: 1.5, color: COLORS.warn, alpha: 0.8 })
    }
    while (barSprites.length < days + 1) {
      const s = new Sprite(Texture.WHITE)
      s.anchor.set(0.5, 1)
      bars.addChild(s)
      barSprites.push(s)
    }
    const bw = Math.max(1, ((Math.PI * 2 * r0) / days) * 0.55)
    barSprites.forEach((s, d) => {
      const t = angle(d, days)
      s.position.set(cx + Math.cos(t) * r0, cy + Math.sin(t) * r0)
      s.rotation = t + Math.PI / 2 // el "arriba" del sprite apunta hacia afuera
      s.width = bw
      s.visible = false
    })
  }

  const layout = () => {
    cx = app.screen.width / 2
    cy = app.screen.height / 2
    A = Math.min(app.screen.width, app.screen.height) * 0.335 // deja aire para el dial y sus etiquetas
    r0 = A * 1.1
    barLen = A * 0.2
    dotScale = (A * 0.019) / 8
    for (let i = 0; i < DOTS; i++) {
      const rad = A * Math.sqrt((i + 0.5) / DOTS) // girasol: reparto uniforme en el disco
      const th = i * 2.3999632
      bx[i] = cx + rad * Math.cos(th)
      by[i] = cy + rad * Math.sin(th)
    }
    glow.position.set(cx, cy)
    glow.width = glow.height = A * 3.2
    needle.width = 1.5
    tip.scale.set(dotScale * 0.7)
    peakMark.scale.set(dotScale * 0.55)
    drawStatic()
  }

  const order = makeOrder(DOTS, 20261126)
  const states = new Uint8Array(DOTS)
  const prev = new Uint8Array(DOTS).fill(255) // 255 = sin estado previo
  let prevIdx = -1
  let time = 0
  let level = 0 // 0 completo · 1 sin destellos ni arcos · 2 sin vibración y resolución 1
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

  layout()
  app.renderer.on('resize', layout)
  // etiquetas del dial con la fuente ya cargada
  let dead = false
  void document.fonts?.ready.then(() => {
    if (!dead) drawStatic()
  })

  /** Infectado más cercano antes de este cuadro: origen probable del contagio (≤ 4 búsquedas por cuadro). */
  const nearestInfected = (i: number) => {
    let best = -1
    let bd = Infinity
    for (let j = 0; j < DOTS; j++) {
      if (prev[j] !== I_) continue
      const dx = bx[j]! - bx[i]!
      const dy = by[j]! - by[i]!
      const d = dx * dx + dy * dy
      if (d < bd) {
        bd = d
        best = j
      }
    }
    return best
  }
  const spawnRing = (kind: number, i: number) => {
    const r = rings.find((q) => q.life >= 1)
    if (!r) return
    r.life = 0
    r.kind = kind
    r.s.tint = kind === I_ ? COLORS.I : COLORS.R
    r.s.visible = true
    r.s.position.set(bx[i]!, by[i]!)
  }

  const tick = (tk: { deltaMS: number }) => {
    const dt = Math.min(tk.deltaMS / 1000, 0.1)
    time += dt
    useSim.getState().advance(dt)
    const { series, params, playhead, capacity } = useSim.getState()
    if (cached.series !== series || cached.cap !== capacity) {
      const m = metrics(series, params)
      const maxI = Math.max(1, m.peakI)
      const norm = capacity === null ? maxI : Math.max(maxI, capacity * 1.15)
      const val = new Float32Array(params.days + 1)
      const over = new Uint8Array(params.days + 1)
      for (let d = 0; d <= params.days; d++) {
        const v = series.I[dayIndex(series, d)]!
        val[d] = v / norm
        over[d] = capacity !== null && v > capacity ? 1 : 0
      }
      cached = { series, cap: capacity, maxI, peakIdx: m.peakDay === null ? -1 : dayIndex(series, m.peakDay), peakDay: m.peakDay ?? -1, norm, val, over }
      drawStatic()
    } else if (ringDays !== params.days) drawStatic()
    const idx = dayIndex(series, playhead)
    assignStates(series, params.N, idx, order, states)
    const forward = prevIdx >= 0 && idx >= prevIdx
    const fx = forward && !reduce && level === 0
    const jitter = !reduce && level < 2
    let spawnedI = 0
    let spawnedR = 0

    for (let i = 0; i < DOTS; i++) {
      const st = states[i] as 0 | 1 | 2
      const p = ps[i]!
      if (st !== prev[i]) {
        p.tint = TINT[st]
        p.alpha = ALPHA[st]
        if (fx && st === I_ && prev[i] === S_ && spawnedI < 4) {
          spawnedI++
          spawnRing(I_, i)
          const j = nearestInfected(i)
          const arc = j >= 0 ? arcs.find((q) => q.life >= 1) : undefined
          if (arc) Object.assign(arc, { x1: bx[j]!, y1: by[j]!, x2: bx[i]!, y2: by[i]!, life: 0 })
        } else if (fx && st === R_ && prev[i] === I_ && spawnedR < 3) {
          spawnedR++
          spawnRing(R_, i)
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
      if (r.kind === I_) {
        r.life = Math.min(1, r.life + dt / 0.9)
        r.s.scale.set(dotScale * 0.9 + (A * 0.09 * r.life) / 32)
        r.s.alpha = Math.pow(1 - r.life, 1.6) * 0.9
      } else {
        r.life = Math.min(1, r.life + dt / 0.6)
        r.s.scale.set((dotScale * 8 * (3.2 - 2.4 * r.life)) / 32)
        r.s.alpha = (1 - r.life) * 0.85
      }
      if (r.life >= 1) r.s.visible = false
    }

    links.clear()
    for (const arc of arcs) {
      if (arc.life >= 1) continue
      arc.life = Math.min(1, arc.life + dt / 0.75)
      const fade = 1 - arc.life
      links.moveTo(arc.x1, arc.y1).lineTo(arc.x2, arc.y2).stroke({ width: Math.max(1, dotScale * 3), color: COLORS.I, alpha: 0.55 * fade })
      const k = Math.min(1, arc.life / 0.45) // partícula que viaja del infectado al nuevo caso
      links.circle(arc.x1 + (arc.x2 - arc.x1) * k, arc.y1 + (arc.y2 - arc.y1) * k, Math.max(1.5, dotScale * 6)).fill({ color: 0xffd0da, alpha: fade })
    }

    // Dial: barras hasta el día actual; crecen al revelarse y se tiñen de ámbar si superan la capacidad.
    const days = params.days
    for (let d = 0; d <= days; d++) {
      const s = barSprites[d]!
      const age = playhead - d
      if (age < 0) {
        s.visible = false
        continue
      }
      const v = cached.val[d]!
      const grow = reduce ? 1 : Math.min(1, 0.25 + age / 2.5)
      s.visible = true
      s.height = Math.max(1.5, v * barLen * grow)
      s.tint = cached.over[d] ? COLORS.warn : COLORS.I
      s.alpha = 0.3 + 0.7 * Math.min(1, v * 1.4)
    }
    const ta = angle(Math.min(playhead, days), days)
    const tv = cached.val[Math.min(days, Math.floor(playhead))] ?? 0
    needle.position.set(cx + Math.cos(ta) * (r0 - A * 0.06), cy + Math.sin(ta) * (r0 - A * 0.06))
    needle.rotation = ta + Math.PI / 2
    needle.height = barLen + A * 0.1
    tip.position.set(cx + Math.cos(ta) * (r0 + tv * barLen), cy + Math.sin(ta) * (r0 + tv * barLen))
    peakMark.visible = cached.peakDay >= 0 && playhead >= cached.peakDay
    if (peakMark.visible) {
      const pa = angle(cached.peakDay, days)
      const pr = r0 + cached.val[Math.round(cached.peakDay)]! * barLen + A * 0.045
      peakMark.position.set(cx + Math.cos(pa) * pr, cy + Math.sin(pa) * pr)
    }

    const iFrac = series.I[idx]! / cached.maxI
    const cold = (params.beta / params.gamma) * (params.S0 / params.N) < 1 // ℛₑ<1: tono frío-verde
    glow.tint = mix(cold ? COLORS.R : COLORS.S, COLORS.I, iFrac)
    glow.alpha = reduce ? 0.22 : (0.06 + 0.42 * iFrac) * (1 + 0.06 * Math.sin(time * 3))

    if (forward && !reduce && cached.peakIdx > 0 && prevIdx < cached.peakIdx && idx >= cached.peakIdx) flashLife = 0
    if (flashLife < 1) {
      flashLife = Math.min(1, flashLife + dt / 1.3)
      flash.visible = true
      flash.position.set(cx, cy)
      flash.tint = 0xff8aa6
      flash.scale.set((r0 * flashLife + 4) / 32)
      flash.alpha = Math.pow(1 - flashLife, 1.4)
      peakMark.scale.set(dotScale * (0.55 + 1.2 * (1 - flashLife)))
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
        ringLayer.visible = links.visible = level === 0
        if (level === 2) app.renderer.resolution = 1
      }
      if (import.meta.env.DEV || SHOW_FPS) window.__sirStats = { fps, level }
      if (overlay && fpsN) overlay.textContent = `fps ${fps.toFixed(0)} · mín ${fpsMin.toFixed(0)} · medio ${(fpsSum / fpsN).toFixed(0)} · nivel ${level} · ${fpsN} s`
    }
  }
  app.ticker.add(tick)

  return () => {
    dead = true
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
      aria-label="Población de 1000 puntos vista como una muestra: azul susceptibles, rojo infectados, verde recuperados. Alrededor, un dial con los infectados de cada día."
    />
  )
})
