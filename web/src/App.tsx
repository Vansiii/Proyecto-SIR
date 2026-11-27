import { useEffect } from 'react'
import { ChallengePanel, ChallengeResult } from './challenge/Challenge'
import { Hud } from './stage/Hud'
import { Stage } from './stage/Stage'
import { useSim } from './store/sim'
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
  useEffect(() => {
    const t = setTimeout(() => {
      if (useSim.getState().mode === 'explore' && useSim.getState().playhead === 0) useSim.getState().play()
    }, 600)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="app">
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
        {mode === 'explore' ? <Controls /> : <span />}
        <p className="notice">
          1 punto = 1/1000 de la población · Valores hipotéticos con fines académicos; no predicen un brote real.
        </p>
      </footer>
    </div>
  )
}
