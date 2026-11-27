# 05-challenge-mode

Estado: abierto (recortable) · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~450 líneas · Depende de: 01, 02, 03

## Specs
S1. Modo "Eres el ministro de Salud": línea de capacidad hospitalaria (por defecto 150 infectados simultáneos sobre N=1000; configurable en `scenarios`). Meta: que `max I(t)` no la supere.
S2. Palancas del jugador: cobertura de vacunación p y reducción de contactos (multiplica β por `1−c`, c∈[0,0,6]). Solo se ajustan antes de lanzar la simulación; luego se reproduce.
S3. Resultado puro y testeable: `score(series, capacity, {p,c})` devuelve `{passed, peakI, margin, total}`. Gana si `peakI ≤ capacity`.
    Aceptación: test con casos conocidos (base p=0 → falla con peakI≈301; p=70 % → pasa).
S4. Retroalimentación: la línea de capacidad pulsa en rojo al superarse; pantalla de resultado animada; botón "reintentar".
S5. Texto honesto: indica que es un escenario hipotético y que reducir contactos y vacunar son abstracciones del modelo.
S6. Reutiliza `simulate`/`metrics`; no duplica matemática.

## Tasks
- [ ] T1 · S3,S6 · inline · commit: —
      Risk: high(contratos) — `score` puro, test primero
- [ ] T2 · S1,S2 · inline · commit: —
      Risk: low
- [ ] T3 · S4 · inline · commit: —
      Risk: low
- [ ] T4 · S5 · inline · commit: —
      Risk: low
- [ ] T5 · S1–S6 · verifier · commit: —
      Risk: high(contratos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
