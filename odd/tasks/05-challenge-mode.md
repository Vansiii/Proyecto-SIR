# 05-challenge-mode

Estado: verificado (verificador independiente); pendiente solo lo que requiere GPU · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~450 líneas · Depende de: 01, 02, 03

## Specs
S1. Modo "Eres el ministro de Salud": línea de capacidad hospitalaria (por defecto 150 infectados simultáneos sobre N=1000; configurable en `scenarios`). Meta: que `max I(t)` no la supere.
S2. Palancas del jugador: cobertura de vacunación p y reducción de contactos (multiplica β por `1−c`, c∈[0,0,6]). Solo se ajustan antes de lanzar la simulación; luego se reproduce.
S3. Resultado puro y testeable: `score(series, capacity, {p,c})` devuelve `{passed, peakI, margin, total}`. Gana si `peakI ≤ capacity`.
    Aceptación: test con casos conocidos (base p=0 → falla con peakI≈301; p=70 % → pasa).
S4. Retroalimentación: la línea de capacidad pulsa en rojo al superarse; pantalla de resultado animada; botón "reintentar".
S5. Texto honesto: indica que es un escenario hipotético y que reducir contactos y vacunar son abstracciones del modelo.
S6. Reutiliza `simulate`/`metrics`; no duplica matemática.

## Tasks
- [x] T1 · S3,S6 · inline · commit: —
      Risk: high(contratos) — `score` puro, test primero
- [x] T2 · S1,S2 · inline · commit: —
      Risk: low
- [x] T3 · S4 · inline · commit: —
      Risk: low
- [x] T4 · S5 · inline · commit: —
      Risk: low
- [x] T5 · S1–S6 · verifier · commit: —
      Risk: high(contratos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
L2. 2026-11-26 · T1 test-first (`challenge/score.test.ts`): RED (módulo inexistente) → GREEN 76/76. `score` puro: base falla con pico 301 (GOLDEN), p=70 % pasa, c=0,5 equivale a ℛ₀=1,5 y pasa, regla exacta ≤ capacidad. Reutiliza `simulate`/`paramsFor`; sin matemática duplicada (S6). `lev` se acepta por contrato aunque la serie ya lo contiene.
L3. Store: `mode` y `capacity`; `setMode` deja el base detenido en día 0. Curves dibuja la línea de capacidad, pulsa en rojo mientras I la supera (solo entonces redibuja cada frame). Palancas bloqueadas al lanzar; resultado animado con «Reintentar». Texto hipotético y de abstracción incluido (S5). Evidencia visual: p=0 día 47 → línea roja pulsando con pico 301; p=70 % → «¡Sistema de salud a salvo!», máx. 1, total 8.
L4. DEV-only: `?mode=challenge&p=&c=` para inspección. T5 verificador pendiente junto con 04/06.
L5. Verificador independiente: S2, S3, S5, S6 PASS; S1 PASS con desviación menor (CAPACITY vive en `challenge/score.ts`, no en `scenarios`; se mantiene, queda registrado); S4 no concluyente sin navegador/GPU. Corregido: la línea ya no pulsa en pausa (`over && playing`); `BASE_BETA`/`cutFromBeta` sustituyen el 0,3 duplicado.
