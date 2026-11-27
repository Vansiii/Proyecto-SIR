# 07-stochastic-mode

Estado: verificado (verificador independiente); pendiente solo lo que requiere GPU · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~300 líneas · Depende de: 01–03

## Specs
S1. Simulación estocástica de agentes (cadena binomial discreta, semilla reproducible) separada del solver determinista: `web/src/solver/stochastic.ts`, pura.
S2. Superpone varias corridas aleatorias (p. ej. 20) sobre la curva I(t) determinista, para mostrar que el modelo es el comportamiento promedio. Etiqueta visible "modo estocástico".
S3. Con la misma semilla, la misma corrida. Conservación `S+I+R=N` exacta en cada paso (enteros).
    Aceptación: test de semilla y de conservación; la media de muchas corridas queda cerca de la curva determinista (tolerancia documentada en el Log al escribir el test).
S4. Puede existir extinción temprana (brotes que no despegan); debe mostrarse, no ocultarse.

## Tasks
- [x] T1 · S1,S3 · inline · commit: —
      Risk: high(datos) — test primero
- [x] T2 · S2,S4 · inline · commit: —
      Risk: low
- [x] T3 · S1–S4 · verifier · commit: —
      Risk: high(datos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
L2. 2026-11-26 · T1 test-first: RED (módulo inexistente) → GREEN 80/80. `solver/stochastic.ts` (cadena binomial, un paso = p.h días; aquí h=1) con PRNG `solver/rng.ts` extraído de `assignStates` (mantiene la capa solver sin importar de stage). Tolerancias documentadas en el test: extinción ≈ 1/ℛ₀ ±0,08 con 300 corridas; total de brotes mayores vs determinista (941) ±5 %; conservación entera exacta en 20 corridas × 161 pasos.
L3. Vista «Estocástico» en ViewTabs: 20 corridas sobre la curva RK4, extinciones tempranas en ámbar y contadas (evidencia: 8 de 20), botón «Nuevas corridas» (otra semilla), etiqueta «Modo estocástico» (regla de dominio 5). T3 verificador pendiente.
L4. Verificador independiente (2026-11-26): S1, S3, S4 PASS; S2 PASS en código (visual no concluyente). Hallazgo medio: la tolerancia «1/ℛ₀ ±0,08» ocultaba un sesgo de discretización (punto fijo del proceso discreto h=1 ≈0,285; medido 0,275 con 3000 corridas). Corregido: se espera 0,28 ±0,07 y el comentario lo explica.
