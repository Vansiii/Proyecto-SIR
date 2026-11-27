import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** Grupo de opciones excluyentes con una píldora que se desliza hasta la opción activa. */
export function Segmented<T extends string | number>(props: {
  id: string
  label: string
  value: T
  options: readonly { id: T; label: ReactNode; title?: string }[]
  onChange: (v: T) => void
  size?: 'sm' | 'md'
}) {
  const { id, label, value, options, onChange, size = 'md' } = props
  return (
    <div className={`seg seg-${size}`} role="group" aria-label={label}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={String(o.id)}
            type="button"
            className={`seg-btn${on ? ' on' : ''}`}
            aria-pressed={on}
            title={o.title}
            onClick={() => !on && onChange(o.id)}
          >
            {on && <motion.span layoutId={`seg-${id}`} className="seg-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="seg-lbl">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
