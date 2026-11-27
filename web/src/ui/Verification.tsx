import { useMemo } from 'react'
import { useSim } from '../store/sim'
import { verify } from './verify'

const num = (v: number) => (Math.abs(v) < 1e-3 && v !== 0 ? v.toExponential(1) : v.toFixed(3)).replace('.', ',')

/** Panel de verificación en vivo: el modelo se comprueba a sí mismo. */
export function Verification() {
  const params = useSim((s) => s.params)
  const checks = useMemo(() => verify(params), [params])
  return (
    <section className="verif" aria-label="Verificación matemática">
      <h2>Verificación</h2>
      <ul>
        {checks.map((c) => (
          <li key={c.id}>
            <span className={`badge ${c.na ? 'na' : c.ok ? 'ok' : 'bad'}`} aria-label={c.na ? 'no aplica' : c.ok ? 'correcto' : 'falla'}>
              {c.na ? '–' : c.ok ? '✓' : '✗'}
            </span>
            <span className="lbl">{c.label}</span>
            <span className="num">{c.na ? 'sin pico' : c.id === 'conservation' ? num(c.a) : `${num(c.a)} · ${num(c.b)}`}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
