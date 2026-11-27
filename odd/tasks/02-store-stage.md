# 02-store-stage

Estado: abierto · Runner: `npm --prefix web test` (Vitest) + medición de fps con el ticker de Pixi · Estrategia de entrega: un commit por unidad · Estimación: ~700 líneas · Depende de: 01

## Specs
S1. Store Zustand (`web/src/store/`): `params`, `series` (precalculada por `simulate`), `playhead` (día, fraccional), `playing`, `speed`. Cambiar un parámetro recalcula `series` y reinicia el playhead. Ningún componente guarda el estado de simulación en `useState`.
    Aceptación: test del store (cambiar β recalcula; reset vuelve a día 0).
S2. El stage Pixi (`web/src/stage/`) lee el store **en el ticker**, sin `setState` por frame ni re-render de React durante la reproducción.
    Aceptación: React Profiler / contador de renders del `<Stage>` = 0 durante 10 s de reproducción.
S3. Exactamente 1000 puntos. Cada punto tiene un rango fijo `u∈[0,1)` (barajado con semilla fija). Estado: `R` si `u<R/N`, `I` si `u<(R+I)/N`, si no `S`. Los conteos usan resto mayor para sumar 1000. Cada punto transiciona solo S→I→R (monótono).
    Aceptación: test de la función pura `assignStates(series, day)` (suma 1000, conteos = redondeo de S/I/R, monotonía al avanzar el día).
S4. Aviso en pantalla: "1 punto = 1/1000 de la población" y "valores hipotéticos con fines académicos".
S5. Curvas S(t), I(t), R(t) dibujadas progresivamente hasta el playhead; marcador de pico con destello en el día 38 del escenario base.
S6. Efectos base (ver `motion-perf`): anillo + estela al pasar un punto a I, brillo global proporcional a I(t). Degradación automática de filtros si el fps medio < 45.
S7. Rendimiento: 60 fps medio con 1000 puntos + efectos en la laptop de la feria; fps mínimo ≥ 45 en 60 s. Sin fugas al desmontar (tickers, listeners, texturas).

## Tasks
- [ ] T1 · S1 · inline · commit: —
      Risk: high(contratos) — store consume `solver`; tipos compartidos
- [ ] T2 · S3 · inline · commit: —
      Risk: high(datos) — `assignStates` pura, test primero
- [ ] T3 · S2,S4 · inline · commit: —
      Risk: high(concurrencia) — ticker, ParticleContainer
- [ ] T4 · S5 · inline · commit: —
      Risk: low
- [ ] T5 · S6 · inline · commit: —
      Risk: high(concurrencia) — efectos y degradación
- [ ] T6 · S7 · verifier · commit: —
      Risk: high(concurrencia) — perfil de 60 s y prueba de desmontaje

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
