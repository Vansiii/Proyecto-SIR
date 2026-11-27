# AGENTS.md — Simulador SIR (Feria Facultativa)

Web interactiva que simula la propagación de epidemias con el modelo SIR (EDO) para la Feria Facultativa (UAGRM, Ecuaciones Diferenciales, Grupo 31). Debe ser **matemáticamente exacta** y **visualmente extraordinaria**. Fuente de verdad matemática: `docs/Proyecto_Feria_Ecuaciones_SIR.docx.md` y `docs/GOLDEN.md`.

## Stack (decidido)
React + Vite + TypeScript · Motion (`motion/react`) para UI · PixiJS v8 (`pixi.js` directo, sin `@pixi/react`) para la simulación visual · Zustand para estado · CSS plano (Tailwind diferido) · Vitest como test runner. GSAP solo si una tarea lo justifica. Sin backend: sitio 100 % estático y funcional offline.

## Comandos
Todo el código está en `web/`. Ejecuta desde la raíz con `npm --prefix web run <script>` (o `cd web`). **Nunca inventes un runner ni un script**: si no existe en `web/package.json`, créalo y regístralo en el doc de la tarea.
- `npm --prefix web run dev` · `build` · `preview`
- `npm --prefix web run typecheck` · `lint` · `test` (Vitest)

## Estructura
```
AGENTS.md · CLAUDE.md · .claude/   Harness (skills, agentes, permisos)
odd/            ROADMAP.md, README.md y tasks/ (un documento por trabajo grande)
docs/           GOLDEN.md (valores de referencia, NO modificar sin orden) e informe .docx.md
web/            Todo lo de React (package.json, vite, tsconfig, node_modules)
  src/solver/     Euler y RK4 en TS puro. SIN React, SIN DOM.
  src/store/      Zustand: parámetros, estado de simulación, escenarios.
  src/stage/      Pixi: puntos, efectos, curvas. Lee el store en el ticker.
  src/ui/         Componentes React (Controls, Verification, Challenge, Kiosk).
  src/scenarios/  Escenarios predefinidos (datos, sin lógica).
```

## Reglas de dominio (inviolables)
1. `solver/` es puro y determinista. Entrada: parámetros; salida: serie temporal. Cero efectos secundarios.
2. Conservación: `S+I+R = N` en cada paso (tolerancia 1e-9 para RK4).
3. El escenario base (N=1000, I0=1, β=0,30, γ=0,10, RK4 h=0,1, 160 días) **debe reproducir `docs/GOLDEN.md`**: pico día 38, I≈301, S en el pico≈332, R∞≈941.
4. El estado de la simulación vive en el store, **no en `useState`**. Pixi lo lee en su `ticker`; nunca uses `setState` por frame.
5. Los 1000 puntos son una representación de fracciones del modelo: la UI debe decirlo ("1 punto = 1/1000 de la población"). Si se añade modo estocástico, etiquétalo como tal.
6. Toda pantalla muestra el aviso: valores hipotéticos con fines académicos, no predicción de un brote real.
7. Texto de UI en español. Identificadores de código en inglés.

## ODD — Organic-Driven Development
Flujo por defecto en cada petición. La planificación y la verificación escalan con claridad y riesgo; no hay fases obligatorias. (Basado en la documentación pública de Gentle AI; ver `odd/README.md`.)

**Protocolo:** Autorizar → Explorar → Resolver incertidumbre → Clasificar → Registrar (si es grande) → Implementar tarea por tarea → Cerrar.

- **Solo lectura** si piden explicar, investigar o proponer. No edites código.
- **Explora antes de cambiar**, proporcional a la petición. Pregunta solo decisiones de producto reales, de una en una.
- **Tamaño** (skill `odd-classify`): *pequeño* si lo entiendes, el riesgo es contenido y se puede reanudar con la petición + `git diff`. *Grande* solo si falla esa prueba (varias sesiones, esperas externas, requisitos que no sobreviven a la compactación). **Nunca por número de archivos o líneas.**
  - Pequeño → inline, sin subagentes ni documento.
  - Grande → crea `odd/tasks/<feature>.md` (skill `odd-task`) **antes** de la primera escritura de código.
- **Riesgo** es un eje aparte que fija la profundidad de verificación. Riesgo alto = toca: **datos** (golden/escenarios), **seguridad**, **contratos compartidos** (tipos de `solver`↔`store`↔`stage`), **concurrencia** (loop de animación, workers), **entrega** (build offline, despliegue) o **no hay test que detecte una regresión**. Un fallo al evaluar el riesgo **nunca** implica riesgo bajo.
- **Riesgo alto → verificador independiente** (agente `verifier`, skill `odd-verify`): no puede ser el mismo que escribió el cambio. El riesgo no obliga a documento de tarea; el tamaño no obliga a verificador.
- **Subagentes**: trabaja inline por defecto. Delega solo con motivo nombrado: exploración amplia (`explorer`, solo lectura, devuelve mapa `ruta:línea`), escritores paralelos con superficies de edición disjuntas, relevo de contexto, o verificador independiente. Ante la duda, inline.
- **Test-first** cuando exista un test ejecutable y un resultado esperado claro: RED observado → implementar → GREEN → refactor. Un test RED por regla pedida. Si no aplica, di por qué y haz comprobaciones funcionales proporcionales.
- **Cierre de tareas** exige resultado observado (comando + salida). Un check no es aprobación ni revisión. No aceptes el autoinforme de un worker como prueba: verifica tú.
- **Los hallazgos no amplían el alcance.** Alcance nuevo requiere autorización del usuario. Los fallos deterministas se arreglan, no se debaten.

## Reglas de animación y rendimiento (skill `motion-perf`)
- Presupuesto: **60 fps con 1000 partículas + efectos** en la laptop de la feria. Mide, no asumas.
- Motion anima UI; Pixi anima la simulación. No mezcles: Motion nunca mueve los 1000 puntos.
- Efectos degradables: si el fps cae bajo el umbral, desactiva filtros costosos automáticamente.
- Respeta `prefers-reduced-motion` y mantén contraste AA.
- Todo efecto debe significar algo (contagio, pico, inmunidad); sin decoración vacía.

## Límites
- **No** hagas commit, push, PR ni merge sin que el usuario lo pida. Commits y publicación son decisiones separadas.
- **No** añadas dependencias sin registrarlas en el doc de la tarea con su motivo. Antes: ¿lo cubre la stdlib, la plataforma o lo ya instalado?
- **No** borres comentarios, pruebas ni espacios por ahorro cosmético; **no** metas abstracciones gratuitas ni dividas artificialmente.
- **No** leas ni toques `.env`, credenciales ni claves.
- **No** modifiques `docs/GOLDEN.md` ni el informe `.docx.md` sin orden explícita.
- Un test fallido se reporta con su salida. Un paso omitido se dice.

## Definición de Hecho
`typecheck`, `lint`, `test` y `build` en verde (salida observada) · los valores de `docs/GOLDEN.md` siguen reproduciéndose · sin regresión de fps · funciona en `preview` sin red · el cambio se puede reanudar desde su `git diff`.
