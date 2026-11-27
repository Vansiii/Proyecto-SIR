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
    <motion.div className="intro" role="dialog" aria-label="Introducción" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          className="intro-beat"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5 }}
        >
          <p className="intro-kicker">{b.kicker}</p>
          <p className="intro-text">{b.text}</p>
        </motion.div>
      </AnimatePresence>
      <p className="intro-skip">Toca o pulsa una tecla para saltar</p>
    </motion.div>
  )
}
