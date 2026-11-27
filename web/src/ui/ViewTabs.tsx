import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Curves } from '../stage/Curves'
import { CompareView } from './CompareView'
import { StepTable } from './StepTable'
import { StochasticView } from './StochasticView'

const VIEWS = [
  { id: 'curves', label: 'Curvas' },
  { id: 'compare', label: 'Euler vs RK4' },
  { id: 'steps', label: 'Paso a paso' },
  { id: 'random', label: 'Estocástico' },
] as const
type View = (typeof VIEWS)[number]['id']

/** Panel derecho superior: curvas, comparación de métodos o tabla de iteraciones. */
export function ViewTabs() {
  const [view, setView] = useState<View>(() => (import.meta.env.DEV && (new URLSearchParams(location.search).get('view') as View)) || 'curves')
  return (
    <section className="panel viewpanel" aria-label="Resultados">
      <div className="tabs" role="group" aria-label="Vista">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" className={`ghost tab${view === v.id ? ' on' : ''}`} aria-pressed={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          className="viewbody"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {view === 'curves' && <Curves />}
          {view === 'compare' && (
            <>
              <CompareView />
              <p className="why">
                Euler avanza con la pendiente del punto actual y su error global es proporcional a h; RK4 combina cuatro pendientes y su error es proporcional a h⁴ (informe, §2.1.7). Con el mismo paso, RK4 es mucho más preciso.
              </p>
            </>
          )}
          {view === 'steps' && <StepTable />}
          {view === 'random' && <StochasticView />}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
