export interface KioskOptions {
  /** cantidad de pasos del ciclo */
  steps: number
  /** lanza el paso i (y reproduce) */
  apply: (i: number) => void
  /** ¿terminó la corrida actual? */
  isDone: () => boolean
  holdMs?: number
  idleMs?: number
  pollMs?: number
}

/**
 * Ciclo automático para el stand: aplica un paso, espera a que termine, pausa holdMs y sigue.
 * `interact()` lo detiene y lo reanuda tras idleMs sin interacción; `stop()` lo apaga del todo.
 */
export function startKiosk(o: KioskOptions) {
  const hold = o.holdMs ?? 4000
  const idle = o.idleMs ?? 30000
  const poll = o.pollMs ?? 500
  let i = -1
  let timer: ReturnType<typeof setTimeout> | undefined
  let idleTimer: ReturnType<typeof setTimeout> | undefined
  let on = true
  let stopped = false

  const clear = () => {
    clearTimeout(timer)
    clearTimeout(idleTimer)
  }
  const step = () => {
    i = (i + 1) % o.steps
    o.apply(i)
    wait()
  }
  const wait = () => {
    timer = setTimeout(() => {
      if (!o.isDone()) return wait()
      timer = setTimeout(step, hold)
    }, poll)
  }
  step()

  return {
    interact() {
      if (stopped) return
      clear()
      on = false
      idleTimer = setTimeout(() => {
        on = true
        step()
      }, idle)
    },
    stop() {
      stopped = true
      on = false
      clear()
    },
    running: () => on,
  }
}
