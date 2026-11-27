import { motion } from 'motion/react'
import { useMemo } from 'react'
import { metrics } from '../solver/metrics'
import { useSim } from '../store/sim'
import { AnimatedNumber } from './AnimatedNumber'

const f1 = (v: number) => v.toFixed(2).replace('.', ',')
const pct = (v: number) => `${v.toFixed(1).replace('.', ',')} %`

/** ℛ₀, ℛₑ y umbral de inmunidad colectiva; todo sale de metrics(). */
export function Meter() {
  const series = useSim((s) => s.series)
  const params = useSim((s) => s.params)
  const p = useSim((s) => s.model.p)
  const m = useMemo(() => metrics(series, params), [series, params])
  const max = Math.max(5, Math.ceil(m.R0))
  const safe = m.Re < 1
  return (
    <div className="meter">
      <div className="meter-nums">
        <span>
          ℛ₀ <strong><AnimatedNumber value={m.R0} format={f1} /></strong>
        </span>
        <span className={safe ? 'ok' : 'hot'}>
          ℛₑ <strong><AnimatedNumber value={m.Re} format={f1} /></strong>
        </span>
        <span>
          Umbral <strong><AnimatedNumber value={m.herdThreshold * 100} format={pct} /></strong>
        </span>
      </div>
      <div className="track" role="img" aria-label={`ℛₑ ${f1(m.Re)}: ${safe ? 'el brote se extingue' : 'el brote crece'}`}>
        <motion.div
          className={`bar ${safe ? 'ok' : 'hot'}`}
          animate={{ width: `${Math.min(100, (m.Re / max) * 100)}%` }}
          transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        />
        <div className="tick" style={{ left: `${(1 / max) * 100}%` }} title="ℛₑ = 1" />
      </div>
      <p className="hint">
        {safe
          ? `Con ${Math.round(p * 100)} % vacunado, ℛₑ < 1: el brote no despega.`
          : `Hace falta vacunar al menos ${pct(m.herdThreshold * 100)} para que ℛₑ < 1.`}
      </p>
    </div>
  )
}
