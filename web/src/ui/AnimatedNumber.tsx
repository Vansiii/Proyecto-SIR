import { animate } from 'motion/react'
import { useEffect, useRef } from 'react'

/** Número con resorte: escribe en el DOM, no re-renderiza por frame. */
export function AnimatedNumber({ value, format }: { value: number; format: (v: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(value)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = ref.current!
    if (reduce) {
      el.textContent = format(value)
      from.current = value
      return
    }
    const a = animate(from.current, value, {
      type: 'spring',
      stiffness: 180,
      damping: 18,
      onUpdate: (v) => {
        from.current = v
        el.textContent = format(v)
      },
    })
    return () => a.stop()
  }, [value, format])
  return (
    <span ref={ref} className="num">
      {format(value)}
    </span>
  )
}
