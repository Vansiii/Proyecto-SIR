import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

// Textos tomados del informe (contexto local y ℛ₀ del sarampión).
const BEATS = [
  { kicker: 'Junio de 2025', text: 'Bolivia declara emergencia sanitaria por un brote de sarampión. La mayoría de los casos, en Santa Cruz.', ms: 2600 },
  { kicker: 'ℛ₀ entre 12 y 18', text: 'Es una de las enfermedades más contagiosas que se conocen: cada caso puede contagiar a muchas personas.', ms: 2600 },
  { kicker: 'Empieza con una persona', text: '¿Cómo se propaga una epidemia y qué la detiene? Lo vamos a ver en vivo, resolviendo ecuaciones diferenciales.', ms: 2600 },
] as const

/**
 * Intro de ≤ 8 s; cualquier tecla, clic o toque la salta.
 * Termina abriendo un iris centrado en la lente: el paciente cero se convierte en la muestra.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const r = document.querySelector('.stage')?.getBoundingClientRect()
    if (r && root.current) {
      root.current.style.setProperty('--ix', `${r.left + r.width / 2}px`)
      root.current.style.setProperty('--iy', `${r.top + r.height / 2}px`)
    }
  }, [])
  useEffect(() => {
    const t = setTimeout(() => (i + 1 < BEATS.length ? setI(i + 1) : onDone()), BEATS[i]!.ms)
    return () => clearTimeout(t)
  }, [i, onDone])
  useEffect(() => {
    const skip = () => onDone()
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [onDone])
  const b = BEATS[i]!
  return (
    <motion.div
      ref={root}
      className="intro"
      role="dialog"
      aria-label="Introducción"
      style={{ '--iris': '0vmax' } as CSSProperties}
      exit={reduce ? { opacity: 0 } : ({ '--iris': '140vmax' } as never)}
      transition={{ duration: reduce ? 0.2 : 1.25, ease: [0.7, 0, 0.15, 1] }}
    >
      <span className="intro-zero" aria-hidden="true" />
      <AnimatePresence mode="wait">
        <motion.div key={i} className="intro-beat" exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }} transition={{ duration: 0.35 }}>
          <motion.p
            className="intro-kicker"
            initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            {b.kicker}
          </motion.p>
          <p className="intro-text">
            {b.text.split(' ').map((w, k) => (
              <motion.span
                key={k}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + k * 0.03, duration: 0.45 }}
              >
                {w}{' '}
              </motion.span>
            ))}
          </p>
        </motion.div>
      </AnimatePresence>
      <div className="intro-progress" aria-hidden="true">
        {BEATS.map((beat, k) => (
          <span key={k}>
            <motion.i
              initial={false}
              animate={{ scaleX: k < i ? 1 : k === i ? [0, 1] : 0 }}
              transition={k === i ? { duration: beat.ms / 1000, ease: 'linear' } : { duration: 0 }}
            />
          </span>
        ))}
      </div>
      <p className="intro-notice">Valores hipotéticos con fines académicos: no predicen un brote real.</p>
      <p className="intro-skip">Toca la pantalla o pulsa una tecla para empezar</p>
    </motion.div>
  )
}
