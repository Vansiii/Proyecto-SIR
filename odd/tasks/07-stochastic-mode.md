# 07-stochastic-mode

Estado: abierto (opcional, primero en recortarse) · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~300 líneas · Depende de: 01–03

## Specs
S1. Simulación estocástica de agentes (cadena binomial discreta, semilla reproducible) separada del solver determinista: `web/src/solver/stochastic.ts`, pura.
S2. Superpone varias corridas aleatorias (p. ej. 20) sobre la curva I(t) determinista, para mostrar que el modelo es el comportamiento promedio. Etiqueta visible "modo estocástico".
S3. Con la misma semilla, la misma corrida. Conservación `S+I+R=N` exacta en cada paso (enteros).
    Aceptación: test de semilla y de conservación; la media de muchas corridas queda cerca de la curva determinista (tolerancia documentada en el Log al escribir el test).
S4. Puede existir extinción temprana (brotes que no despegan); debe mostrarse, no ocultarse.

## Tasks
- [ ] T1 · S1,S3 · inline · commit: —
      Risk: high(datos) — test primero
- [ ] T2 · S2,S4 · inline · commit: —
      Risk: low
- [ ] T3 · S1–S4 · verifier · commit: —
      Risk: high(datos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
