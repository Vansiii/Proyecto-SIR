import { useRef } from 'react'

// Datos de la portada del informe.
const TEAM = [
  ['Pinto Quiroga David Isac', 'Ingeniería Informática'],
  ['Amelunge Alexjaiky Ivan Silvester', 'Ingeniería de Sistemas'],
  ['Pérez Guizada Edwin Josué', 'Ingeniería de Sistemas'],
  ['Bustamante Olivera Héctor Josué', 'Ingeniería en Redes y Telec.'],
] as const

export function Credits() {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="ghost" onClick={() => ref.current?.showModal()}>
        Créditos
      </button>
      <dialog ref={ref} className="sheet credits" aria-labelledby="credits-title" onClick={(e) => e.target === ref.current && ref.current.close()}>
        <h2 id="credits-title">Propagación de epidemias mediante el modelo SIR</h2>
        <dl className="credits-meta">
          <dt>Universidad</dt><dd>Universidad Autónoma Gabriel René Moreno, Facultad de Ciencias de la Computación y Telecomunicaciones</dd>
          <dt>Materia</dt><dd>Ecuaciones Diferenciales, Grupo 31</dd>
          <dt>Categoría</dt><dd>Área Matemáticas, nivel Intermedio</dd>
          <dt>Docente</dt><dd>Ing. Seña Avendaño Eulogio</dd>
        </dl>
        <ul>
          {TEAM.map(([n, c]) => (
            <li key={n}>
              <strong>{n}</strong> <span>{c}</span>
            </li>
          ))}
        </ul>
        <p className="hint">Santa Cruz – Bolivia · Noviembre 2026. Valores hipotéticos con fines académicos; no predicen un brote real.</p>
        <form method="dialog">
          <button type="submit">Cerrar</button>
        </form>
      </dialog>
    </>
  )
}
