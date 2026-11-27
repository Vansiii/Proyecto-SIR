import { useEffect } from 'react'
import { Curves } from './stage/Curves'
import { Hud } from './stage/Hud'
import { Stage } from './stage/Stage'
import { useSim } from './store/sim'
import { Meter } from './ui/Meter'
import { ModelControls } from './ui/ModelControls'
import { Verification } from './ui/Verification'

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

export function App() {
  useEffect(() => {
    const t = setTimeout(() => {
      if (useSim.getState().playhead === 0) useSim.getState().play()
    }, 600)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="app">
      <header>
        <p className="eyebrow">Ecuaciones diferenciales · Modelo SIR</p>
        <h1>Propagación de epidemias</h1>
      </header>
      <main>
        <section className="panel" aria-label="Población">
          <Stage />
          <Hud />
        </section>
        <div className="side">
          <section className="panel" aria-label="Curvas">
            <Curves />
          </section>
          <section className="panel side-info" aria-label="Parámetros">
            <ModelControls />
            <Meter />
            <Verification />
          </section>
        </div>
      </main>
      <footer>
        <Controls />
        <p className="notice">
          1 punto = 1/1000 de la población · Valores hipotéticos con fines académicos; no predicen un brote real.
        </p>
      </footer>
    </div>
  )
}
