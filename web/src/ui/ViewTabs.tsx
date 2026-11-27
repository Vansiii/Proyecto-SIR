import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Curves } from '../stage/Curves'
import { CompareView } from './CompareView'
import { StepTable } from './StepTable'
import { Segmented } from './Segmented'
import { StochasticView } from './StochasticView'

const VIEWS = [
  { id: 'curves', label: 'Curvas', title: 'S(t), I(t) y R(t): cuántas personas hay en cada estado cada día' },
  { id: 'compare', label: 'Euler vs RK4', title: 'Cuánto se equivoca cada método numérico' },
  { id: 'steps', label: 'Paso a paso', title: 'Las primeras iteraciones de Euler, número por número' },
  { id: 'random', label: 'Estocástico', title: 'El papel del azar: 20 brotes simulados al azar' },
] as const
type View = (typeof VIEWS)[number]['id']

/** Panel derecho superior: curvas, comparación de métodos o tabla de iteraciones. */
export function ViewTabs() {
  const [view, setView] = useState<View>(() => (import.meta.env.DEV && (new URLSearchParams(location.search).get('view') as View)) || 'curves')
  return (
    <section className="panel viewpanel" aria-label="Resultados">
      <div className="tabs">
        <Segmented id="view" label="Vista" size="sm" value={view} options={VIEWS} onChange={setView} />
        <span className="tabs-desc">{VIEWS.find((v) => v.id === view)!.title}</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          className="viewbody"
          initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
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
