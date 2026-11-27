# 03-controls-scenarios-verification

Estado: abierto · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~600 líneas · Depende de: 01, 02

## Specs
S1. Sliders de β (0,05–0,80), γ (0,05–0,50) y vacunación p (0–100 %), con resorte (Motion) y valor numérico animado. Cambiar uno recalcula la simulación vía el store.
S2. Medidor ℛ₀ y ℛₑ = ℛ₀(1−p) en vivo, con la línea de umbral `1 − 1/ℛ₀`. Color/temperatura de la escena según ℛₑ (<1 verde-frío, >1 cálido-rojo).
S3. Escenarios predefinidos (`web/src/scenarios/`, solo datos): Base (0,30/0,10), β 0,20 / 0,40 / 0,50, γ 0,15 / 0,25, vacunación 40 / 60 / 70 %, y "Sarampión (ℛ₀≈15)" con umbral ≈ 93 %. Transición animada entre escenarios.
    Aceptación: cada escenario del informe produce los valores de las Tablas 6 y 7 (test que cruza `scenarios` con el golden).
S4. Panel de verificación en vivo: `S+I+R=N`, `S_pico vs N/ℛ₀`, ecuación del tamaño final (ambos lados y diferencia), todos calculados con `metrics`. Indicador ✓/✗ con tolerancias de `sir-golden`.
S5. Los valores mostrados salen del solver; ninguno escrito a mano en componentes.
    Aceptación: grep de literales 301/941/332 en `web/src/ui` y `web/src/stage` vacío.
S6. Texto en español, accesible: controles con etiqueta, foco visible, contraste AA, operables con teclado.

## Tasks
- [ ] T1 · S3,S5 · inline · commit: —
      Risk: high(datos) — escenarios vs golden, test primero
- [ ] T2 · S1,S6 · inline · commit: —
      Risk: low
- [ ] T3 · S2 · inline · commit: —
      Risk: low
- [ ] T4 · S4,S5 · inline · commit: —
      Risk: high(datos) — números mostrados al jurado
- [ ] T5 · S1–S6 · verifier · commit: —
      Risk: high(datos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
