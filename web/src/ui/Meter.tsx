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
  const ticks = Array.from({ length: max + 1 }, (_, k) => k)
  return (
    <section className={`meter ${safe ? 'ok' : 'hot'}`} aria-label="Número reproductivo">
      <div className="meter-lead">
        <div className="re">
          <span className="re-sym">ℛₑ</span>
          <strong className="re-val"><AnimatedNumber value={m.Re} format={f1} /></strong>
        </div>
        <motion.p className="verdict" key={safe ? 'ok' : 'hot'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {safe
            ? `Cada infectado contagia a menos de una persona: con ${Math.round(p * 100)} % vacunado el brote no despega.`
            : `Cada infectado contagia a más de una persona: el brote crece. Frenarlo exige vacunar al menos ${pct(herd * 100)}.`}
        </motion.p>
      </div>
      <div className="gauge" role="img" aria-label={`ℛₑ ${f1(m.Re)}: ${safe ? 'el brote se extingue' : 'el brote crece'}`}>
        <div className="gauge-safe" style={{ width: `${(1 / max) * 100}%` }} />
        <motion.div
          className="gauge-fill"
          animate={{ width: `${Math.min(100, (m.Re / max) * 100)}%` }}
          transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        />
        {ticks.map((k) => (
          <span key={k} className={`gauge-tick${k === 1 ? ' one' : ''}`} style={{ left: `${(k / max) * 100}%` }}>
            <i />
            {k}
          </span>
        ))}
      </div>
      <dl className="meter-sub">
        <div>
          <dt>ℛ₀ = β/γ</dt>
          <dd className="num"><AnimatedNumber value={m.R0} format={f1} /></dd>
          <dd className="meter-hint">contagios por caso sin vacunas</dd>
        </div>
        <div>
          <dt>Umbral 1 − 1/ℛ₀</dt>
          <dd className="num"><AnimatedNumber value={herd * 100} format={pct} /></dd>
          <dd className="meter-hint">vacunación para la inmunidad colectiva</dd>
        </div>
      </dl>
    </section>
  )
}
