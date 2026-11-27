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
  const herd = Math.max(0, m.herdThreshold)
  return (
    <div className={`meter ${safe ? 'ok' : 'hot'}`}>
      <div className="meter-nums">
        <div className="stat">
          <span className="stat-k">ℛ₀</span>
          <strong><AnimatedNumber value={m.R0} format={f1} /></strong>
          <span className="stat-d">contagios por caso sin vacunas (β/γ)</span>
        </div>
        <div className={`stat ${safe ? 'ok' : 'hot'}`}>
          <span className="stat-k">ℛₑ</span>
          <strong><AnimatedNumber value={m.Re} format={f1} /></strong>
          <span className="stat-d">contagios por caso con {Math.round(p * 100)} % vacunado</span>
        </div>
        <div className="stat">
          <span className="stat-k">Umbral</span>
          <strong><AnimatedNumber value={herd * 100} format={pct} /></strong>
          <span className="stat-d">a vacunar para frenar el brote (1 − 1/ℛ₀)</span>
        </div>
      </div>
      <div className="track" role="img" aria-label={`ℛₑ ${f1(m.Re)}: ${safe ? 'el brote se extingue' : 'el brote crece'}`}>
        <motion.div
          className="bar"
          animate={{ width: `${Math.min(100, (m.Re / max) * 100)}%` }}
          transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        />
        <div className="tick" style={{ left: `${(1 / max) * 100}%` }}>
          <span>ℛₑ = 1</span>
        </div>
        <span className="track-zone left">se apaga</span>
        <span className="track-zone right">crece</span>
      </div>
      <motion.p className="verdict" key={safe ? 'ok' : 'hot'} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
        <span className="verdict-icon" aria-hidden="true">{safe ? '🛡' : '⚠'}</span>
        {safe
          ? `Con ${Math.round(p * 100)} % vacunado, ℛₑ < 1: el brote no despega (inmunidad colectiva).`
          : `ℛₑ > 1: el brote crece. Hace falta vacunar al menos ${pct(herd * 100)} para frenarlo.`}
      </motion.p>
    </div>
  )
}
