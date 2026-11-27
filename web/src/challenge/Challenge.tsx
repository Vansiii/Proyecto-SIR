import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { AnimatedNumber } from '../ui/AnimatedNumber'
import { useSim } from '../store/sim'
import { CAPACITY, MAX_CONTACT_CUT, challengeParams, cutFromBeta, score } from './score'

const int = (v: number) => String(Math.round(v))
const pct = (v: number) => `${Math.round(v * 100)} %`

/** Palancas del jugador: solo se ajustan antes de lanzar; luego se reproduce. */
export function ChallengePanel() {
  const [p, setP] = useState(0)
  const [c, setC] = useState(0)
  const running = useSim((s) => s.playing || s.playhead > 0)
  const launch = () => {
    const { beta } = challengeParams({ p, c })
    useSim.getState().setModel({ beta, gamma: 0.1, p })
  }
  return (
    <div className="challenge">
      <h2>Eres el ministro de Salud</h2>
      <p className="hint">
        El hospital soporta {CAPACITY} infectados a la vez (de 1000). Antes de que llegue el brote, elige cuánto vacunar y cuánto reducir los contactos. Gana si la curva roja nunca cruza la línea.
      </p>
      <div className="slider">
        <label htmlFor="ch-p">
          Cobertura de vacunación
          <AnimatedNumber value={p} format={pct} />
        </label>
        <input id="ch-p" type="range" min={0} max={1} step={0.01} value={p} disabled={running} onChange={(e) => setP(Number(e.target.value))} />
      </div>
      <div className="slider">
        <label htmlFor="ch-c">
          Reducción de contactos
          <AnimatedNumber value={c} format={pct} />
        </label>
        <input id="ch-c" type="range" min={0} max={MAX_CONTACT_CUT} step={0.01} value={c} disabled={running} onChange={(e) => setC(Number(e.target.value))} />
      </div>
      <button type="button" disabled={running} onClick={launch}>
        Lanzar simulación
      </button>
      <p className="hint">
        Escenario hipotético. Vacunar y reducir contactos son abstracciones del modelo (reducir contactos multiplica β por 1 − reducción); no describen una política real.
      </p>
    </div>
  )
}

/** Pantalla de resultado sobre la población al terminar la corrida. */
export function ChallengeResult() {
  const done = useSim((s) => s.mode === 'challenge' && s.playhead >= s.params.days)
  const series = useSim((s) => s.series)
  const model = useSim((s) => s.model)
  const capacity = useSim((s) => s.capacity) ?? CAPACITY
  const r = useMemo(
    () => score(series, capacity, { p: model.p, c: cutFromBeta(model.beta) }),
    [series, capacity, model],
  )
  return (
    <AnimatePresence>
      {done && (
        <motion.div
          className={`result ${r.passed ? 'win' : 'lose'}`}
          role="status"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 16 }}
        >
          <h2>{r.passed ? '¡Sistema de salud a salvo!' : 'Hospitales desbordados'}</h2>
          <p>
            Máximo de infectados a la vez: <strong className="num"><AnimatedNumber value={r.peakI} format={int} /></strong> (capacidad {capacity})
            {r.passed ? `. Sobró margen de ${Math.round(r.margin)}.` : `. Faltaron ${Math.round(-r.margin)} camas.`}
          </p>
          <p>
            En total se contagiaron <strong className="num">{Math.round(r.total)}</strong> de 1000 personas.
          </p>
          <button type="button" onClick={() => useSim.getState().setMode('challenge')}>
            Reintentar
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
