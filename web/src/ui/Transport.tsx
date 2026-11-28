import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef } from 'react'
import { metrics } from '../solver/metrics'
import { useSim } from '../store/sim'
import { Segmented } from './Segmented'

const SPEEDS = [
  { id: 4, label: '×½', title: 'Lenta: 4 días por segundo' },
  { id: 8, label: '×1', title: 'Normal: 8 días por segundo' },
  { id: 20, label: '×2½', title: 'Rápida: 20 días por segundo' },
] as const

const seek = (day: number) => {
  const { params } = useSim.getState()
  useSim.setState({ playhead: Math.max(0, Math.min(params.days, day)), playing: false })
}

/** Teclas: Espacio reproduce/pausa, ← → mueven un día (Mayús: 10), R reinicia. */
function useShortcuts(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input, select, textarea, dialog[open]')) return
      const s = useSim.getState()
      if (e.code === 'Space' && !t.closest('button')) {
        e.preventDefault()
        if (s.playing) s.pause()
        else s.play()
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        seek(Math.floor(s.playhead) + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1))
      } else if (e.key === 'r' || e.key === 'R') {
        s.reset()
        s.play()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}

function Icon({ kind }: { kind: 'play' | 'pause' | 'replay' }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.svg
        key={kind}
        viewBox="0 0 24 24"
        width="22"
        height="22"
        aria-hidden="true"
        initial={{ scale: 0.4, opacity: 0, rotate: -40 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        exit={{ scale: 0.4, opacity: 0, rotate: 40 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        {kind === 'play' && <path d="M8 5.5v13l11-6.5z" fill="currentColor" />}
        {kind === 'pause' && <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />}
        {kind === 'replay' && (
          <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor" />
        )}
      </motion.svg>
    </AnimatePresence>
  )
}

/**
 * Barra de tiempo bajo la población: reproducir, línea de tiempo arrastrable con el pico marcado y velocidad.
 * La posición se escribe en el DOM desde una suscripción: cero re-renders por frame.
 */
export function Transport({ interactive }: { interactive: boolean }) {
  const playing = useSim((s) => s.playing)
  const ended = useSim((s) => s.playhead >= s.params.days)
  const speed = useSim((s) => s.speed)
  const series = useSim((s) => s.series)
  const params = useSim((s) => s.params)
  const peakDay = useMemo(() => metrics(series, params).peakDay, [series, params])
  const range = useRef<HTMLInputElement>(null)
  const dayOut = useRef<HTMLSpanElement>(null)
  useShortcuts(interactive)

  useEffect(() => {
    const paint = () => {
      const { playhead, params: p } = useSim.getState()
      const el = range.current
      if (!el) return
      if (document.activeElement !== el || !el.matches(':active')) el.value = String(playhead)
      el.style.setProperty('--p', String(playhead / p.days))
      const d = String(Math.floor(playhead))
      if (dayOut.current && dayOut.current.textContent !== d) dayOut.current.textContent = d
      el.setAttribute('aria-valuetext', `Día ${d} de ${p.days}`)
    }
    paint()
    return useSim.subscribe(paint)
  }, [])

  const { play, pause, reset } = useSim.getState()
  const kind = playing ? 'pause' : ended ? 'replay' : 'play'
  return (
    <div className={`transport${interactive ? '' : ' locked'}`}>
      {interactive && (
        <motion.button
          type="button"
          className="play"
          aria-label={playing ? 'Pausar (Espacio)' : ended ? 'Repetir desde el día 0' : 'Reproducir (Espacio)'}
          title={playing ? 'Pausar · Espacio' : 'Reproducir · Espacio'}
          onClick={playing ? pause : play}
          whileTap={{ scale: 0.9 }}
          data-state={kind}
        >
          <Icon kind={kind} />
        </motion.button>
      )}
      <div className="timeline">
        <div className="timeline-head">
          <span className="timeline-day">
            Día <span ref={dayOut} className="num">0</span>
            <span className="muted"> / {params.days}</span>
          </span>
          {interactive && <span className="kbd-hint">Arrastra para viajar en el tiempo, o usa <kbd>←</kbd> <kbd>→</kbd></span>}
        </div>
        <div className="scrub">
          <input
            ref={range}
            type="range"
            min={0}
            max={params.days}
            step={0.1}
            defaultValue={0}
            disabled={!interactive}
            aria-label="Línea de tiempo (días)"
            onInput={(e) => seek(Number(e.currentTarget.value))}
          />
          {peakDay !== null && (
            <motion.span
              key={peakDay}
              className="scrub-peak"
              style={{ left: `${(peakDay / params.days) * 100}%` }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              title={`Pico: día ${Math.round(peakDay)}`}
              aria-hidden="true"
            >
              <i />
              <b>pico</b>
            </motion.span>
          )}
        </div>
      </div>
      {interactive && (
        <div className="transport-end">
          <button
            type="button"
            className="ghost icon-btn"
            aria-label="Reiniciar desde el día 0 (R)"
            title="Reiniciar · R"
            onClick={() => {
              reset()
              play()
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6h2v12H6zM9.5 12 18 6v12z" fill="currentColor" />
            </svg>
          </button>
          <Segmented id="speed" label="Velocidad" size="sm" value={speed} options={SPEEDS} onChange={useSim.getState().setSpeed} />
        </div>
      )}
    </div>
  )
}
