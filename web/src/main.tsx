import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'
import { useSim } from './store/sim'

// Solo desarrollo: ?day=40 abre la simulación en ese día (para inspeccionar el pico).
if (import.meta.env.DEV) {
  const d = Number(new URLSearchParams(location.search).get('day'))
  if (d > 0) useSim.setState({ playhead: d })
}

createRoot(document.getElementById('root')!).render(<App />)
