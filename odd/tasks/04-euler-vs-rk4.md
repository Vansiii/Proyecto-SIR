# 04-euler-vs-rk4

Estado: verificado (verificador independiente); pendiente solo lo que requiere GPU · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad · Estimación: ~350 líneas · Depende de: 01, 03

## Specs
S1. Selector de método (Euler / RK4) y de paso h (0,05–2 días). El stage y las curvas usan el método elegido.
S2. Vista de comparación: curva I(t) de Euler superpuesta a la de RK4 (referencia h=0,1) con el error máximo en infectados mostrado. Con Euler h=1 la diferencia debe ser visible y cuantificada.
    Aceptación: test que calcula el error máx. Euler(h=1) vs RK4(h=0,1) y es > 0; con Euler h=0,01 el error es menor que con h=1.
S3. Tabla "paso a paso" de las primeras iteraciones de Euler (n, Sₙ, Iₙ, Rₙ) con las fórmulas (10)–(12) del informe, resaltando la fila actual del playhead. Coincide con la Tabla 4.
S4. Resumen didáctico (1–2 frases) que explique por qué RK4 es más preciso (error ∝ h⁴ vs ∝ h), sin afirmar números que no estén en el informe.

## Tasks
- [x] T1 · S1 · inline · commit: —
      Risk: high(contratos) — método en el store y consumidores
- [x] T2 · S2 · inline · commit: —
      Risk: high(datos) — test de error primero
- [x] T3 · S3 · inline · commit: —
      Risk: high(datos) — debe coincidir con la Tabla 4
- [x] T4 · S4 · inline · commit: —
      Risk: low
- [x] T5 · S1–S3 · verifier · commit: —
      Risk: high(datos)

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
L2. 2026-11-26 · T2/T3 test-first (compare.test.ts): error máx. de I frente a RK4 h=0,1 con interpolación lineal; Euler h=1 > 1 persona, Euler h=0,01 menor, RK4 h=1 más de 5× mejor que Euler h=1; tabla paso a paso = Tabla 4 (<1e-4). Sin dependencias nuevas.
L3. `model` del store gana `method` y `h`; `paramsFor` los acepta (por defecto rk4/0,1). Vistas Curvas · Euler vs RK4 · Paso a paso (ViewTabs, Motion). Evidencia visual: con Euler h=1 el error máx. en I es 44,31 personas (día 30); fila n=4 resaltada = 997,3930 / 2,0705 / 0,5365 (Tabla 4).
L4. Decisión: el panel de verificación usa el método elegido; con Euler h=1 marca ✗ en pico y tamaño final y lo explica en pantalla («error del método, no del modelo»), porque ocultarlo sería deshonesto y es didáctico. S4 cita solo h vs h⁴ del informe (§2.1.7), sin cifras inventadas.
L5. Hallazgos del verificador de la tarea 03 aplicados: tolerancia ±1 de maxI solo en la celda p=40 %; `MotionConfig reducedMotion="user"`. Quedan: duplicación de ℛₑ en Stage, simulate por evento del slider (medir en la laptop).
L6. DEV-only: `?view=compare|steps` y `?method=euler&h=1` para inspección. T5 (verificador independiente) pendiente, se lanza junto con 05/06.
L7. Verificador independiente: S1–S4 PASS; h=2 y h=0,05 revisados por razonamiento (índices sin desbordar), sin test dedicado.
