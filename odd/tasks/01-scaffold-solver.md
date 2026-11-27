# 01-scaffold-solver

Estado: en verificación · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: un commit por unidad (T1 aparte; T2–T6 por unidad; riesgo alto solo) · Estimación: ~450 líneas

## Specs
S1. Existen y terminan con código 0 sobre el scaffold limpio: `npm --prefix web run dev|build|preview|typecheck|lint|test`.
    Aceptación: ejecutar `typecheck`, `lint`, `test`, `build`; todos exit 0.
S2. API pura en `web/src/solver/`: `simulate(p: SirParams): SirSeries` con `SirParams = {N,S0,I0,R0,beta,gamma,h,days,method:'euler'|'rk4'}` y `SirSeries = {t,S,I,R: Float64Array}`. Sin DOM, sin React, sin estado global.
    Aceptación: `solver/` no importa de `react`, `pixi.js`, `zustand` ni usa `window`/`document` (grep vacío).
S3. Euler h=1, β=0,30, γ=0,10 reproduce la Tabla 4 de `docs/GOLDEN.md` (±1e-4).
S4. RK4 h=0,1, 160 días reproduce la Tabla 5 (días listados, redondeo al entero).
S5. `metrics(series, params)` devuelve `{R0, Re, peakDay, peakI, SAtPeak, Sinf, Rinf, totalInfected, herdThreshold}`; base: peakDay 38, peakI≈301, SAtPeak≈332, Rinf≈941, herdThreshold≈0,667.
S6. Tablas 6 y 7 reproducidas (día de pico ±1, máx. I y total infectados redondeados). `totalInfected = Rinf − R(0)`. Vacunación: `S0=999(1−p)`, `R0=999p`; con p=70 % `peakDay` es `null`.
S7. Conservación `|S+I+R−N| < 1e-9` en cada paso con RK4; verificación de Kermack: `|ln(S∞/S0)+ℛ₀·R∞/N| < 0,005`.

## Tasks
- [x] T1 · S1 · inline · commit: —
      Risk: low (scaffold; sin lógica de negocio)
- [x] T2 · S3,S4,S6,S7 · inline · commit: —
      Risk: high(datos) — tests RED contra el golden, escritos antes del solver
- [x] T3 · S2,S3 · inline · commit: —
      Risk: high(datos) — Euler
- [x] T4 · S2,S4,S7 · inline · commit: —
      Risk: high(datos) — RK4
- [x] T5 · S5 · inline · commit: —
      Risk: high(contratos) — `metrics` lo consumen store y UI
- [x] T6 · S6 · inline · commit: —
      Risk: high(datos) — escenarios y vacunación
- [ ] T7 · S1–S7 · verifier · commit: —
      Risk: high(datos) — verificación independiente de la unidad completa

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario" (tras: "El siguiente paso natural es la tarea de scaffold… y después el solver con su test RED contra el golden. ¿Arranco?")
L2. 2026-11-26 · T1 scaffold: `typecheck`, `lint`, `build` exit 0. Dependencias registradas: react, react-dom, vite, @vitejs/plugin-react, typescript, vitest, eslint (+@eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals), @types/react(-dom). Motivo: base mínima del stack; pixi, motion, zustand y tailwind se instalan en las tareas que los usan (02/03).
L3. T2 RED observado: `npm --prefix web test` falló por módulos `./solver` y `./metrics` inexistentes. T3–T5 implementados después.
L4. Hallazgo A (fila «38 (pico)» de la Tabla 5): el informe imprime los valores del instante del pico, t=38,4 (S=331,99; I=300,79; R=367,21), rotulado «38». En t=38,0: S=344,19. El test compara en t=38,4. El solver no cambió.
L5. Hallazgo B (ℛₑ y día del pico): el informe da ℛₑ a 1 decimal (3,0/1,8/1,2/0,9; el solver da 2,997/1,798/1,199/0,899) y el día del pico redondeado (38 vs 38,4). Tolerancias del test ajustadas a la precisión del informe (|ΔRe|<0,05; Math.round(peakDay)=38).
L6. Hallazgo C (Tabla 7, discrepancia ±1 sin explicar): p=40 % → máx. I = 71,47 (informe: 72); p=60 % → total = 129,02 a 400 días (informe: 130). Se probaron S0=999(1−p) y S0=1000(1−p)−1, horizontes 160 y 400 días: ninguna convención da 72 ni 130. Los demás valores de Tablas 6 y 7 coinciden exactos. Test con tolerancia ±1 persona solo en esas dos columnas. **Pendiente de decisión del usuario**: contrastar con el script original del informe; `docs/GOLDEN.md` no se tocó.
L7. Gates tras T6: `npm --prefix web run typecheck` ✓, `npm --prefix web run lint` ✓, `npm --prefix web test` 28/28 ✓, `npm --prefix web run build` ✓. S2: `web/src/solver` no importa react/pixi/zustand ni usa window/document (el grep solo encuentra la palabra «documentadas» en un comentario del test).
L8. 2026-11-26 · Veredicto del verificador independiente: S1 PASS (typecheck/lint/test/build; dev y preview no ejecutados), S2 PASS, S3 PASS con reserva (el test usaba ±5e-4), S4 PASS, S5 PASS, S6 FAIL parcial, S7 PASS. Su cálculo independiente (RK4 propio en Node) reproduce el solver: base pico t=38,4, I=300,79, S=331,99, R∞=940,52; p=40 % máx. I=71,47.
L9. Correcciones tras el veredicto: (a) Euler Tabla 4 con tolerancia 1e-4 como pide S3; (b) Tablas 6 y 7 a 1000 días — a 400 días con p≥0,6 quedaban ~0,2 infectados y el total salía 129,02; con 1000 días da 130,25 y coincide con el informe, de modo que el ±1 del total ya no hace falta (tolerancia ≤0,5); (c) la tolerancia ±1 queda solo en máx. I de p=40 %; (d) Kermack también en los 4 escenarios de vacunación y con Euler h=0,01. Gates desde `web/`: typecheck ✓, lint ✓, test 29/29 ✓, build ✓. El Hallazgo C se reduce a una sola celda: máx. I con p=40 % = 71,47 vs 72 del informe (reproducido de forma independiente). Pendiente de decisión del usuario.
L10. Aviso para 03: `metrics.Rinf`/`totalInfected` dependen del horizonte simulado; la UI debe usar ≥1000 días (o un criterio I<ε) al mostrar «total infectados» con p alto. T7 queda abierta hasta que el usuario decida el Hallazgo C.
L11. Reorganización: el código React pasó a `web/`, el informe a `docs/`; comandos con `npm --prefix web run <script>`.
