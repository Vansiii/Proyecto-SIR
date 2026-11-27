import { SCENARIOS } from '../scenarios'
import { useSim } from '../store/sim'
import type { Method } from '../solver/types'
import type { Model } from '../store/sim'
import { AnimatedNumber } from './AnimatedNumber'

const f2 = (v: number) => v.toFixed(2).replace('.', ',')
const pct = (v: number) => `${Math.round(v * 100)} %`

function Slider(props: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  fmt: (v: number) => string
  onChange: (v: number) => void
}) {
  const { id, label, value, min, max, step, fmt, onChange } = props
  return (
    <div className="slider">
      <label htmlFor={id}>
        {label}
        <AnimatedNumber value={value} format={fmt} />
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export function ModelControls() {
  const model = useSim((s) => s.model)
  const set = useSim.getState().setModel
  const same = (a: Pick<Model, 'beta' | 'gamma' | 'p'>, b: Pick<Model, 'beta' | 'gamma' | 'p'>) => a.beta === b.beta && a.gamma === b.gamma && a.p === b.p
  return (
    <div className="model">
      <Slider id="beta" label="β · contagio" value={model.beta} min={0.05} max={0.8} step={0.01} fmt={f2} onChange={(beta) => set({ beta })} />
      <Slider id="gamma" label="γ · recuperación" value={model.gamma} min={0.05} max={0.5} step={0.01} fmt={f2} onChange={(gamma) => set({ gamma })} />
      <Slider id="vax" label="Vacunados al inicio" value={model.p} min={0} max={1} step={0.01} fmt={pct} onChange={(p) => set({ p })} />
      <div className="method">
        <label htmlFor="method">Método</label>
        <select id="method" value={model.method} onChange={(e) => set({ method: e.target.value as Method })}>
          <option value="rk4">Runge-Kutta 4</option>
          <option value="euler">Euler</option>
        </select>
      </div>
      <Slider id="h" label="Paso h (días)" value={model.h} min={0.05} max={2} step={0.05} fmt={f2} onChange={(h) => set({ h })} />
      <div className="chips" role="group" aria-label="Escenarios predefinidos">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`ghost chip${same(model, s) ? ' on' : ''}`}
            aria-pressed={same(model, s)}
            onClick={() => set({ beta: s.beta, gamma: s.gamma, p: s.p })}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
