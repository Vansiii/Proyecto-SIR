import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

// Textos tomados del informe (contexto local y ℛ₀ del sarampión).
const BEATS = [
  { kicker: 'Junio de 2025', text: 'Bolivia declara emergencia sanitaria por un brote de sarampión. La mayoría de los casos, en Santa Cruz.', ms: 2400 },
  { kicker: 'ℛ₀ entre 12 y 18', text: 'Es una de las enfermedades más contagiosas que se conocen: cada caso puede contagiar a muchas personas.', ms: 2400 },
  { kicker: 'Ecuaciones diferenciales', text: '¿Cómo se propaga una epidemia y qué la detiene? Lo vamos a ver en vivo.', ms: 2200 },
] as const

/** Intro de ≤ 8 s; cualquier tecla, clic o toque la salta. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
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
      className="intro"
      role="dialog"
      aria-label="Introducción"
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
      transition={{ duration: 0.5 }}
    >
      <div className="intro-orb" aria-hidden="true" />
      <AnimatePresence mode="wait">
        <motion.div key={i} className="intro-beat" exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }} transition={{ duration: 0.35 }}>
          <motion.p
            className="intro-kicker"
            initial={{ opacity: 0, y: 24, letterSpacing: '0.12em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '-0.02em' }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {b.kicker}
          </motion.p>
          <p className="intro-text">
            {b.text.split(' ').map((w, k) => (
              <motion.span
                key={k}
                initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.25 + k * 0.035, duration: 0.4 }}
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
      <p className="intro-skip">Toca la pantalla o pulsa una tecla para empezar</p>
    </motion.div>
  )
}
