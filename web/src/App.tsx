import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { KioskButton } from './kiosk/KioskButton'
import { ChallengePanel, ChallengeResult } from './challenge/Challenge'
import { Hud } from './stage/Hud'
import { Stage } from './stage/Stage'
import { useSim } from './store/sim'
import type { Mode } from './store/sim'
import { Credits } from './ui/Credits'
import { Help } from './ui/Help'
import { Intro } from './ui/Intro'
import { Meter } from './ui/Meter'
import { ModelControls } from './ui/ModelControls'
import { Segmented } from './ui/Segmented'
import { Story } from './ui/Story'
import { Transport } from './ui/Transport'
import { Verification } from './ui/Verification'
import { ViewTabs } from './ui/ViewTabs'

const MODES = [
  { id: 'explore', label: 'Explorar', title: 'Mueve los parámetros y observa' },
  { id: 'challenge', label: 'Reto del ministro', title: 'Eres el ministro de Salud: evita que los hospitales se desborden' },
] as const

function ModeSwitch() {
  const mode = useSim((s) => s.mode)
  const onChange = (m: Mode) => {
    useSim.getState().setMode(m)
    if (m === 'explore') useSim.getState().play()
  }
  return <Segmented id="mode" label="Modo" value={mode} options={MODES} onChange={onChange} />
}

/** Entrada escalonada de los bloques al terminar la intro. */
const rise = (show: boolean, k: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: show ? { opacity: 1, y: 0 } : undefined,
  transition: { delay: 0.35 + 0.1 * k, duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
})

export function App() {
  const mode = useSim((s) => s.mode)
  const q = new URLSearchParams(location.search)
  const wantKiosk = q.has('kiosk')
  const [intro, setIntro] = useState(() => !q.has('nointro') && !(import.meta.env.DEV && (q.has('day') || q.has('view') || q.has('mode'))))
  const endIntro = useCallback(() => setIntro(false), [])
  useEffect(() => {
    if (intro || wantKiosk) return
    const t = setTimeout(() => {
      if (useSim.getState().mode === 'explore' && useSim.getState().playhead === 0) useSim.getState().play()
    }, 600)
    return () => clearTimeout(t)
  }, [intro, wantKiosk])
  const show = !intro
  return (
    <div className="app">
      <AnimatePresence>{intro && <Intro onDone={endIntro} />}</AnimatePresence>
      <motion.header className="masthead" {...rise(show, 0)}>
        <div className="brand">
          <h1>Propagación de epidemias</h1>
          <p className="deck">El modelo SIR resuelto en vivo con Runge-Kutta 4</p>
        </div>
        <ModeSwitch />
        <nav className="tools" aria-label="Ayuda y presentación">
          <Help autoOpen={show && !wantKiosk} />
          <KioskButton auto={wantKiosk && !intro} />
          <Credits />
        </nav>
      </motion.header>
      <main>
        <section className="specimen" aria-label="Población">
          <div className="stage-area">
            <Stage />
            <Story />
            <Hud />
            <ChallengeResult />
          </div>
          <motion.div {...rise(show, 2)}>
            <Transport interactive={mode === 'explore'} />
          </motion.div>
        </section>
        <motion.aside className="bench" aria-label="Instrumentos" {...rise(show, 1)}>
          <ViewTabs />
          <section className="bench-body" aria-label={mode === 'explore' ? 'Parámetros' : 'Reto'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                className="side-body"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
              >
                {mode === 'explore' ? (
                  <>
                    <Meter />
                    <ModelControls />
                    <Verification />
                  </>
                ) : (
                  <ChallengePanel />
                )}
              </motion.div>
            </AnimatePresence>
          </section>
        </motion.aside>
      </main>
      <footer className="notice">
        Cada punto representa 1/1000 de la población. Valores hipotéticos con fines académicos: no predicen un brote real.
      </footer>
    </div>
  )
}
