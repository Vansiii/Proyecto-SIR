import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles.css'
import { useSim } from './store/sim'

// Solo desarrollo: ?day=40 abre la simulación en ese día (para inspeccionar el pico).
if (import.meta.env.DEV) {
  const d = Number(new URLSearchParams(location.search).get('day'))
  const q = new URLSearchParams(location.search)
  if (q.get('method') === 'euler') useSim.getState().setModel({ method: 'euler', h: Number(q.get('h') ?? 1) })
  if (q.get('mode') === 'challenge') {
    useSim.getState().setMode('challenge')
    if (q.has('p')) useSim.getState().setModel({ beta: 0.3 * (1 - Number(q.get('c') ?? 0)), p: Number(q.get('p')) })
  }
  if (d > 0) useSim.setState({ playhead: d })
}

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
