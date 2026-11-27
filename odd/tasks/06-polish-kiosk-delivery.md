# 06-polish-kiosk-delivery

Estado: abierto · Runner: `npm --prefix web test` (Vitest) + `npm --prefix web run build && npm --prefix web run preview` · Estrategia de entrega: un commit por unidad; entrega sola · Estimación: ~600 líneas · Depende de: 01–04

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
- [ ] T1 · S1 · inline · commit: —
      Risk: low
- [ ] T2 · S2 · inline · commit: —
      Risk: high(concurrencia) — temporizadores e inactividad
- [ ] T3 · S3,S4,S8 · inline · commit: —
      Risk: low
- [ ] T4 · S5 · verifier · commit: —
      Risk: high(concurrencia) — medición en hardware real
- [ ] T5 · S6 · verifier · commit: —
      Risk: high(entrega) — build offline
- [ ] T6 · S7 · inline · commit: —
      Risk: high(entrega) — publicación; requiere autorización del usuario (push/despliegue)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
