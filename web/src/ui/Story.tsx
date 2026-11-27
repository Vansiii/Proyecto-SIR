import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { metrics } from '../solver/metrics'
import { dayIndex, useSim } from '../store/sim'

const f1 = (v: number) => v.toFixed(1).replace('.', ',')
type Phase = 'start' | 'none' | 'grow' | 'peak' | 'fall' | 'end'

/**
 * Narrador: traduce el estado del modelo a una frase. El selector devuelve una cadena corta
 * (fase + ℛₑ(t) redondeado) para re-renderizar solo cuando la frase cambia, no por frame.
 */
export function Story() {
  const series = useSim((s) => s.series)
  const params = useSim((s) => s.params)
  const m = useMemo(() => metrics(series, params), [series, params])
  const key = useSim((s) => {
    const n = dayIndex(s.series, s.playhead)
    const ReT = (s.params.beta / s.params.gamma) * (s.series.S[n]! / s.params.N)
    let phase: Phase
    if (m.peakDay === null) phase = 'none'
    else if (s.playhead < 1) phase = 'start'
    else if (s.playhead >= s.params.days || (s.playhead > m.peakDay && s.series.I[n]! < 1)) phase = 'end'
    else if (Math.abs(s.playhead - m.peakDay) < 2.5) phase = 'peak'
    else phase = s.playhead < m.peakDay ? 'grow' : 'fall'
    return `${phase}|${phase === 'grow' || phase === 'fall' ? f1(ReT) : ''}`
  })
  const [phase, re] = key.split('|') as [Phase, string]

  const text: Record<Phase, { tag: string; msg: string }> = {
    start: { tag: 'Día 0', msg: `1 persona infectada entre ${params.N}. Cada una contagia, en promedio, a ${f1(m.Re)}.` },
    none: { tag: 'Sin brote', msg: `ℛₑ = ${f1(m.Re)} < 1: cada infectado contagia a menos de una persona y la enfermedad se apaga sola.` },
    grow: { tag: 'Crece', msg: `Cada infectado contagia hoy a ${re} personas (ℛₑ > 1): los casos se multiplican.` },
    peak: { tag: 'Pico', msg: `Máximo de ${Math.round(m.peakI)} infectados a la vez, día ${Math.round(m.peakDay ?? 0)}. Desde aquí, ℛₑ < 1.` },
    fall: { tag: 'Baja', msg: `Quedan pocos susceptibles: cada infectado contagia a ${re} (< 1). El brote se apaga.` },
    end: { tag: 'Final', msg: `Se contagiaron ${Math.round(m.totalInfected)} de ${params.N}; ${Math.round(m.Sinf)} nunca enfermaron.` },
  }
  const t = text[phase]
  return (
    <div className="story" data-phase={phase}>
      {/* solo se anuncia el cambio de fase, no cada décima de ℛₑ */}
      <span className="sr-only" aria-live="polite">{t.tag}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={phase}
          initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
          transition={{ duration: 0.28 }}
        >
          <span className="story-tag">{t.tag}</span>
          <span className="story-msg">{t.msg}</span>
        </motion.p>
      </AnimatePresence>
    </div>
  )
}
