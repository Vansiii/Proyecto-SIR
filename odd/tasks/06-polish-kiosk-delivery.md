# 06-polish-kiosk-delivery

Estado: en verificación (T4 fps y T6 despliegue pendientes) · Runner: `npm --prefix web test` (Vitest) + `npm --prefix web run build && npm --prefix web run preview` · Estrategia de entrega: un commit por unidad; entrega sola · Estimación: ~600 líneas · Depende de: 01–04

## Specs
S1. Intro cinematográfica (≤ 8 s, saltable con cualquier tecla/clic) que presenta el problema (brote de sarampión en Santa Cruz) y lleva a la simulación. GSAP solo si se registra aquí con motivo; por defecto Motion.
S2. Modo kiosco: pantalla completa, ciclo automático de escenarios (base → β → vacunación → umbral), se detiene al primer toque y se reanuda tras 30 s de inactividad.
S3. Tipografía, paleta y espaciado coherentes (aplicar `frontend-design`); estados de carga, vacíos y error cuidados.
S4. Accesibilidad: `prefers-reduced-motion` respetado, contraste AA, navegación por teclado, `lang="es"`, textos alternativos.
S5. Rendimiento medido y registrado en el Log: fps medio y mínimo en 60 s en la laptop de la feria; degradación de efectos verificada.
S6. Build estático que funciona **sin red**: sin CDN ni fuentes remotas; `npm --prefix web run preview` desconectado recorre base, vacunación y kiosco sin errores en consola.
S7. Despliegue: sitio estático (GitHub Pages o Netlify) + copia offline (`dist/` comprimido) + QR a la versión en línea.
S8. Portada/créditos con integrantes, facultad, docente y aviso de valores hipotéticos (tomados del informe).

## Tasks
- [x] T1 · S1 · inline · commit: —
      Risk: low
- [x] T2 · S2 · inline · commit: —
      Risk: high(concurrencia) — temporizadores e inactividad
- [x] T3 · S3,S4,S8 · inline · commit: —
      Risk: low
- [ ] T4 · S5 · verifier · commit: —
      Risk: high(concurrencia) — medición en hardware real
- [x] T5 · S6 · verifier · commit: —
      Risk: high(entrega) — build offline
- [ ] T6 · S7 · inline · commit: —
      Risk: high(entrega) — publicación; requiere autorización del usuario (push/despliegue)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
L2. 2026-11-26 · Dependencia registrada: `vite-plugin-singlefile` (devDependency) para `build:offline`: un `index.html` autocontenido que abre con doble clic (`file://`), porque los módulos ES del `dist/` normal no cargan desde `file://`. Motivo: ¿lo cubre la plataforma? No. Se omitió GSAP (Motion basta).
L3. T1 intro: 3 beats con textos del informe (≈7,4 s medidos en tiempo real vía CDP), saltable con tecla/clic/toque. Nota de método: en Edge headless con `--virtual-time-budget` la intro parece congelada (artefacto de tiempo virtual); se comprobó en tiempo real.
L4. T2 kiosco test-first (`kiosk.test.ts`, 5 casos con timers falsos: ciclo, módulo, interacción detiene y reanuda a los 30 s, nueva interacción reinicia la cuenta, `stop()` cancela todo). Nota honesta: el test y la implementación se escribieron en el mismo paso, no se observó RED. Evidencia real (CDP, `?nointro&kiosk&fps`): β 0,3 → 0,4 a ~25 s (20 s de corrida + 4 s de pausa).
L5. T3: créditos con `<dialog>` nativo (integrantes y docente de la portada del informe), estado «Cargando…» y `<noscript>`, `lang="es"`. Contraste AA y navegación por teclado: por inspección, sin medición de contraste.
L6. T4 (S5) **sin cerrar**: `?fps` muestra fps actual/mínimo/medio y nivel de degradación (también en producción). En este entorno, render por software: 30 fps medio, nivel 2 (no representativo). Falta la medición en la laptop de la feria.
L7. T5 (S6): `build` y `build:offline` en verde; `preview` solo pide recursos del mismo origen (9 recursos, 1 origen); el `index.html` único funciona desde `file://` (41 días en HUD, 2 canvas, β=0,3). No hay fuentes ni CDN remotos.
L8. T6 (S7) **pendiente de autorización**: no se publicó nada. `scripts/pack-offline.ps1` genera `Simulador-SIR-offline.zip` (≈290 kB). Falta decidir hosting (el repo es privado; GitHub Pages en privado exige plan de pago) y el QR con la URL final.
L9. Verificador independiente (T1–T3, T5): PASS en código; no concluyentes: pantalla completa y reanudación del kiosco en navegador real, contraste AA, teclado, preview sin red. Corregido: con el kiosco activo, `apply` fuerza modo Explorar (antes podía mezclarse con el Reto).
