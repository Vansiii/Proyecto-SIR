import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { SCENARIOS } from '../scenarios'
import { useSim } from '../store/sim'
import type { Method } from '../solver/types'
import type { Model } from '../store/sim'
import { AnimatedNumber } from './AnimatedNumber'
import { Segmented } from './Segmented'

const f2 = (v: number) => v.toFixed(2).replace('.', ',')
const f1 = (v: number) => v.toFixed(1).replace('.', ',')
const pct = (v: number) => `${Math.round(v * 100)} %`

// Agrupación de los escenarios (datos en scenarios/index.ts; aquí solo presentación).
const GROUPS = [
  { title: 'Referencia', ids: ['base', 'sarampion'] },
  { title: 'Más o menos contagio (β)', ids: ['beta-020', 'beta-040', 'beta-050'] },
  { title: 'Recuperación más rápida (γ)', ids: ['gamma-015', 'gamma-025'] },
  { title: 'Vacunación', ids: ['vac-40', 'vac-60', 'vac-70'] },
] as const
const byId = new Map(SCENARIOS.map((s) => [s.id, s]))

function Slider(props: {
  id: string
  sym: string
  label: string
  value: number
  min: number
  max: number
  step: number
  fmt: (v: number) => string
  caption: string
  onChange: (v: number) => void
}) {
  const { id, sym, label, value, min, max, step, fmt, caption, onChange } = props
  return (
    <div className="slider">
      <label htmlFor={id}>
        <span className="slider-sym" aria-hidden="true">{sym}</span>
        <span className="slider-name">{label}</span>
        <AnimatedNumber value={value} format={fmt} />
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-describedby={`${id}-cap`}
        style={{ '--fill': (value - min) / (max - min) } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <p id={`${id}-cap`} className="caption">{caption}</p>
    </div>
  )
}

export function ModelControls() {
  const model = useSim((s) => s.model)
  const set = useSim.getState().setModel
  const same = (a: Pick<Model, 'beta' | 'gamma' | 'p'>, b: Pick<Model, 'beta' | 'gamma' | 'p'>) => a.beta === b.beta && a.gamma === b.gamma && a.p === b.p
  return (
    <div className="model">
      <fieldset className="group">
        <legend>La enfermedad</legend>
        <Slider
          id="beta"
          sym="β"
          label="Contagio"
          value={model.beta}
          min={0.05}
          max={0.8}
          step={0.01}
          fmt={f2}
          caption={`Cada infectado produce ${f2(model.beta)} contagios por día (si todos fueran susceptibles).`}
          onChange={(beta) => set({ beta })}
        />
        <Slider
          id="gamma"
          sym="γ"
          label="Recuperación"
          value={model.gamma}
          min={0.05}
          max={0.5}
          step={0.01}
          fmt={f2}
          caption={`Un infectado sana en ${f1(1 / model.gamma)} días en promedio (1/γ).`}
          onChange={(gamma) => set({ gamma })}
        />
      </fieldset>
      <fieldset className="group">
        <legend>La prevención</legend>
        <Slider
          id="vax"
          sym="p"
          label="Vacunados al inicio"
          value={model.p}
          min={0}
          max={1}
          step={0.01}
          fmt={pct}
          caption={`${Math.round(999 * model.p)} de 1000 personas empiezan inmunes (en verde).`}
          onChange={(p) => set({ p })}
        />
      </fieldset>

      <div className="scenarios">
        <h3 className="group-title">Escenarios del informe</h3>
        {GROUPS.map((g) => (
          <div key={g.title} className="chips" role="group" aria-label={g.title}>
            <span className="chips-title">{g.title}</span>
            {g.ids.map((id) => {
              const s = byId.get(id)!
              const on = same(model, s)
              return (
                <motion.button
                  key={id}
                  type="button"
                  className={`chip${on ? ' on' : ''}`}
                  aria-pressed={on}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => set({ beta: s.beta, gamma: s.gamma, p: s.p })}
                >
                  {on && <motion.span layoutId="chip-on" className="chip-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className="seg-lbl">{s.label}</span>
                </motion.button>
              )
            })}
          </div>
        ))}
      </div>

      <details className="advanced">
        <summary>
          Método numérico <span className="muted">{model.method === 'rk4' ? 'Runge-Kutta 4' : 'Euler'} con h = {f2(model.h)}</span>
        </summary>
        <div className="advanced-body">
          <div className="method">
            <span id="method-lbl">Método</span>
            <Segmented
              id="method"
              label="Método numérico"
              size="sm"
              value={model.method}
              options={[
                { id: 'rk4', label: 'Runge-Kutta 4', title: 'Cuatro pendientes por paso: error ∝ h⁴' },
                { id: 'euler', label: 'Euler', title: 'Una pendiente por paso: error ∝ h' },
              ] as const}
              onChange={(method: Method) => set({ method })}
            />
          </div>
          <Slider
            id="h"
            sym="h"
            label="Paso en días"
            value={model.h}
            min={0.05}
            max={2}
            step={0.05}
            fmt={f2}
            caption="Cada cuántos días calcula el método. Más grande = más rápido pero menos preciso (ver «Euler vs RK4»)."
            onChange={(h) => set({ h })}
          />
        </div>
      </details>
    </div>
  )
}
