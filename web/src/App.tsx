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
  { id: 'challenge', label: 'Reto: ministro de Salud', title: 'Evita que los hospitales se desborden' },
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
  initial: { opacity: 0, y: 18 },
  animate: show ? { opacity: 1, y: 0 } : undefined,
  transition: { delay: 0.08 * k, type: 'spring' as const, stiffness: 220, damping: 26 },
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
      <motion.header {...rise(show, 0)}>
        <div className="brand">
          <p className="eyebrow">Ecuaciones diferenciales · Modelo SIR</p>
          <h1>Propagación de epidemias</h1>
        </div>
        <ModeSwitch />
      </motion.header>
      <main>
        <motion.section className="panel stage-panel" aria-label="Población" {...rise(show, 1)}>
          <div className="stage-area">
            <Stage />
            <Hud />
            <Story />
            <ChallengeResult />
          </div>
          <Transport interactive={mode === 'explore'} />
        </motion.section>
        <div className="side">
          <motion.div className="side-top" {...rise(show, 2)}>
            <ViewTabs />
          </motion.div>
          <motion.section className="panel side-info" aria-label={mode === 'explore' ? 'Parámetros' : 'Reto'} {...rise(show, 3)}>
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
                    <ModelControls />
                    <Meter />
                    <Verification />
                  </>
                ) : (
                  <ChallengePanel />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        </div>
      </main>
      <motion.footer {...rise(show, 4)}>
        <div className="controls">
          <Help autoOpen={show && !wantKiosk} />
          <KioskButton auto={wantKiosk && !intro} />
          <Credits />
        </div>
        <p className="notice">
          <span className="notice-dot" aria-hidden="true" />
          1 punto = 1/1000 de la población · Valores hipotéticos con fines académicos; no predicen un brote real.
        </p>
      </motion.footer>
    </div>
  )
}
