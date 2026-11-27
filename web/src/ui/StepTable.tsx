import { useMemo } from 'react'
import { stepRows } from '../solver/compare'
import { simulate } from '../solver/solver'
import { useSim } from '../store/sim'

const ROWS = 6
const f4 = (v: number) => v.toFixed(4).replace('.', ',')

/** Primeras iteraciones de Euler (fórmulas 10–12 del informe); resalta la fila del playhead. */
export function StepTable() {
  const params = useSim((s) => s.params)
  const h = params.method === 'euler' ? params.h : 1
  const rows = useMemo(
    () => stepRows(simulate({ ...params, method: 'euler', h, days: h * ROWS }), ROWS),
    [params, h],
  )
  // primitivo: solo re-renderiza al cambiar de fila, no por frame
  const current = useSim((s) => Math.min(ROWS - 1, Math.floor(s.playhead / h + 1e-9)))
  return (
    <div className="steps">
      <p className="formula num">
        Sₙ₊₁ = Sₙ − h·β·Sₙ·Iₙ/N<br />
        Iₙ₊₁ = Iₙ + h·(β·Sₙ·Iₙ/N − γ·Iₙ)<br />
        Rₙ₊₁ = Rₙ + h·γ·Iₙ
      </p>
      <table>
        <caption>Método de Euler con h = {h.toString().replace('.', ',')} día</caption>
        <thead>
          <tr><th>n</th><th>Sₙ</th><th>Iₙ</th><th>Rₙ</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n} className={r.n === current ? 'now' : undefined} aria-current={r.n === current ? 'true' : undefined}>
              <td>{r.n}</td><td className="num">{f4(r.S)}</td><td className="num">{f4(r.I)}</td><td className="num">{f4(r.R)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
