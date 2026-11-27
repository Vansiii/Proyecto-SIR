# 04-euler-vs-rk4

Estado: abierto · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~350 líneas · Depende de: 01, 03

## Specs
S1. Selector de método (Euler / RK4) y de paso h (0,05–2 días). El stage y las curvas usan el método elegido.
S2. Vista de comparación: curva I(t) de Euler superpuesta a la de RK4 (referencia h=0,1) con el error máximo en infectados mostrado. Con Euler h=1 la diferencia debe ser visible y cuantificada.
    Aceptación: test que calcula el error máx. Euler(h=1) vs RK4(h=0,1) y es > 0; con Euler h=0,01 el error es menor que con h=1.
S3. Tabla "paso a paso" de las primeras iteraciones de Euler (n, Sₙ, Iₙ, Rₙ) con las fórmulas (10)–(12) del informe, resaltando la fila actual del playhead. Coincide con la Tabla 4.
S4. Resumen didáctico (1–2 frases) que explique por qué RK4 es más preciso (error ∝ h⁴ vs ∝ h), sin afirmar números que no estén en el informe.

## Tasks
- [ ] T1 · S1 · inline · commit: —
      Risk: high(contratos) — método en el store y consumidores
- [ ] T2 · S2 · inline · commit: —
      Risk: high(datos) — test de error primero
- [ ] T3 · S3 · inline · commit: —
      Risk: high(datos) — debe coincidir con la Tabla 4
- [ ] T4 · S4 · inline · commit: —
      Risk: low
- [ ] T5 · S1–S3 · verifier · commit: —
      Risk: high(datos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
