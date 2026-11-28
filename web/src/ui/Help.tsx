import { useEffect, useRef } from 'react'
import { CSS } from '../stage/palette'
import { useSim } from '../store/sim'

const SEEN = 'sir-help-seen'

/** «¿Cómo se lee?»: guía de una pantalla. Se abre sola la primera vez (salvo en kiosco). */
export function Help({ autoOpen }: { autoOpen: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const resume = useRef(false)
  // Pausa mientras se lee la guía y retoma al cerrar (solo si estaba en marcha).
  const open = () => {
    resume.current = useSim.getState().playing
    useSim.getState().pause()
    ref.current?.showModal()
  }
  useEffect(() => {
    if (!autoOpen) return
    try {
      if (localStorage.getItem(SEEN)) return
    } catch {
      return // file:// o modo privado sin almacenamiento: no forzar la guía
    }
    const t = setTimeout(() => {
      localStorage.setItem(SEEN, '1')
      open()
    }, 900)
    return () => clearTimeout(t)
  }, [autoOpen])
  return (
    <>
      <button type="button" className="ghost help-btn" onClick={open}>
Cómo se lee
      </button>
      <dialog ref={ref} className="sheet help" aria-labelledby="help-title" onClick={(e) => e.target === ref.current && ref.current.close()}
        onClose={() => resume.current && useSim.getState().play()}
      >
        <h2 id="help-title">Cómo se lee el simulador</h2>
        <ol className="help-steps">
          <li>
            <b>Cada punto es 1/1000 de la población.</b> Su color dice en qué estado está:
            <span className="legend">
              <span><i className="dot sm" style={{ background: CSS.S }} /> Susceptible: puede contagiarse</span>
              <span><i className="dot lg" style={{ background: CSS.I }} /> Infectado: contagia</span>
              <span><i className="dot xs" style={{ background: CSS.R }} /> Recuperado o vacunado: inmune</span>
            </span>
          </li>
          <li>
            <b>Mueve los controles</b> y la epidemia se recalcula al instante:
            β es cuánto contagia la enfermedad, γ qué tan rápido se sana, y la vacunación protege desde el día 0.
          </li>
          <li>
            <b>Mira ℛₑ:</b> cuántas personas contagia cada infectado. Si es mayor que 1 el brote crece; si es menor, se apaga.
          </li>
          <li>
            <b>Viaja en el tiempo</b> arrastrando la línea de tiempo bajo la muestra. El dial que la rodea dibuja los infectados de cada día. Teclado: <kbd>Espacio</kbd> reproduce o pausa, <kbd>←</kbd> <kbd>→</kbd> mueven un día, <kbd>R</kbd> reinicia.
          </li>
          <li>
            <b>¿Te animas?</b> En <em>Reto</em> eres el ministro de Salud: evita que los hospitales se desborden.
          </li>
        </ol>
        <p className="hint">Las curvas salen de resolver las ecuaciones diferenciales del modelo SIR con Runge-Kutta 4. Valores hipotéticos con fines académicos.</p>
        <form method="dialog">
          <button type="submit" autoFocus>¡Entendido!</button>
        </form>
      </dialog>
    </>
  )
}
