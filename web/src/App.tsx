import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { KioskButton } from './kiosk/KioskButton'
import { ChallengePanel, ChallengeResult } from './challenge/Challenge'
import { Hud } from './stage/Hud'
import { Stage } from './stage/Stage'
import { useSim } from './store/sim'
import { Credits } from './ui/Credits'
import { Intro } from './ui/Intro'
import { Meter } from './ui/Meter'
import { ModelControls } from './ui/ModelControls'
import { Verification } from './ui/Verification'
import { ViewTabs } from './ui/ViewTabs'

function Controls() {
  const playing = useSim((s) => s.playing)
  const speed = useSim((s) => s.speed)
  const { play, pause, reset, setSpeed } = useSim.getState()
  return (
    <div className="controls">
      <button type="button" onClick={playing ? pause : play}>
        {playing ? 'Pausa' : 'Reproducir'}
      </button>
      <button
        type="button"
        className="ghost"
        onClick={() => {
          reset()
          play()
        }}
      >
        Reiniciar
      </button>
      <label>
        Velocidad
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          <option value={4}>Lenta</option>
          <option value={8}>Normal</option>
          <option value={20}>Rápida</option>
        </select>
      </label>
    </div>
  )
}

function ModeSwitch() {
  const mode = useSim((s) => s.mode)
  const set = useSim.getState().setMode
  return (
    <div className="modes" role="group" aria-label="Modo">
      <button type="button" className={`ghost tab${mode === 'explore' ? ' on' : ''}`} aria-pressed={mode === 'explore'} onClick={() => mode !== 'explore' && (set('explore'), useSim.getState().play())}>
        Explorar
      </button>
      <button type="button" className={`ghost tab${mode === 'challenge' ? ' on' : ''}`} aria-pressed={mode === 'challenge'} onClick={() => mode !== 'challenge' && set('challenge')}>
        Reto
      </button>
    </div>
  )
}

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
  return (
    <div className="app">
      <AnimatePresence>{intro && <Intro onDone={endIntro} />}</AnimatePresence>
      <header>
        <p className="eyebrow">Ecuaciones diferenciales · Modelo SIR</p>
        <h1>Propagación de epidemias</h1>
        <ModeSwitch />
      </header>
      <main>
        <section className="panel" aria-label="Población">
          <Stage />
          <Hud />
          <ChallengeResult />
        </section>
        <div className="side">
          <ViewTabs />
          <section className="panel side-info" aria-label="Parámetros">
            {mode === 'explore' ? (
              <>
                <ModelControls />
                <Meter />
                <Verification />
              </>
            ) : (
              <ChallengePanel />
            )}
          </section>
        </div>
      </main>
      <footer>
        <div className="controls">
          {mode === 'explore' ? <Controls /> : null}
          <KioskButton auto={wantKiosk && !intro} />
          <Credits />
        </div>
        <p className="notice">
          1 punto = 1/1000 de la población · Valores hipotéticos con fines académicos; no predicen un brote real.
        </p>
      </footer>
    </div>
  )
}
