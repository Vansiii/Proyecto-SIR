# 08 · Rediseño UI/UX «Campo oscuro»

Estado: en curso · Runner: `npm --prefix web test` (Vitest) · Estrategia de entrega: sin commit hasta que el usuario lo pida · Estimación: ~1500 líneas (CSS casi completo + componentes)

## Dirección
La población se presenta como una muestra vista en un microscopio de fluorescencia de campo oscuro.
- Color: fondo `#000` (campo oscuro), superficie de instrumento `#0C0F14`; fluoróforos con significado: S `#5C8DFF` (DAPI), I `#FF3366` (mCherry), R `#3FEA94` (GFP); capacidad hospitalaria `#FFB43D`.
- Tipografía: Fraunces (titulares, narrador, títulos de sección), Instrument Sans (interfaz), IBM Plex Mono (solo lecturas numéricas).
- Elemento memorable: dial de días alrededor de la lente con I(t) en barras radiales, aguja del día y marca del pico.
- Una sola secuencia orquestada: la intro termina abriendo un iris que revela la lente.
- Efectos con significado: arco de transmisión (de un infectado cercano al nuevo), destello verde al inmunizarse, destello del pico, barras ámbar si se supera la capacidad (reto).

## Specs
S1. Golden y dominio intactos: solver/store/escenarios sin cambios de lógica.
    Aceptación: `npm --prefix web test` verde.
S2. Funciona sin red: fuentes empaquetadas localmente (sin CDN).
    Aceptación: `build` y `build:offline` verdes; `dist-offline/index.html` no referencia `fonts.googleapis`/`http`.
S3. Aviso académico y "1 punto = 1/1000 de la población" visibles en toda pantalla.
S4. Rendimiento: efectos nuevos de Pixi pasan por la degradación existente (nivel ≥1 los apaga) y respetan `prefers-reduced-motion`.
S5. Texto de UI en español; foco visible; contraste AA.

## Dependencias añadidas
- `@fontsource-variable/fraunces`, `@fontsource-variable/instrument-sans`, `@fontsource/ibm-plex-mono`: fuentes autoalojadas para el sitio offline (la plataforma no ofrece estas familias; un CDN rompería el modo sin red).

## Tasks
- [x] T1 · S2 · fuentes + tokens · inline · Risk: high(entrega)
- [x] T2 · S3,S5 · estructura App, header, footer, CSS completo · inline · Risk: low
- [x] T3 · S4 · Stage: dial radial, arcos de transmisión, destellos de inmunidad, lente · inline · Risk: high(concurrencia)
- [x] T4 · S5 · Intro con iris, Meter, Story, Hud, Challenge, diálogos · inline · Risk: low
- [ ] T5 · S1-S5 · verificación independiente · verifier · Risk: high

## Log
L1. Petición original (literal): "Toma el rol de Diseñador de interfaces de usuario y experiencia de usuario senior con amplia experiencia. Actualmente el diseño de la UI/UX de este proyecto se ve muy hecho por inteligencia artificial. Lo que quiero es que realices rediseño completo de la UI/UX extraordinamente profesional, que no parezca hecho por IA, con efectos especiales, efectos visuales increibles, animaciones, transiciones y caracteristicas llamativas."
L2. 2026-11-28 · Implementado T1–T4. Evidencia: `npm --prefix web run typecheck` y `lint` sin salida de error; `npm --prefix web test` → "Test Files 9 passed (9) · Tests 85 passed (85)"; `build` → "✓ built"; `build:offline` → dist-offline/index.html 1.783 kB con 18 woff2 incrustados como data:font/woff2 y 0 referencias a fonts.googleapis/gstatic. Capturas headless (Chrome + SwiftShader) revisadas en 1600×900, 1366×768 (explorar, reto, Euler vs RK4, guía, intro) y 640 px.
    Decisiones: riel izquierdo (narrador arriba, lecturas abajo) porque el HUD tapaba el dial; el resultado del reto se centra en la lente; emojis eliminados; pestañas con subrayado en vez de píldoras.
    Pendiente: medir fps reales con `?fps` en la laptop de la feria (SwiftShader no sirve para medir). El HTML offline creció por las fuentes (todas las subfamilias de unicode-range).
L3. 2026-11-28 · Verificador independiente: S1–S5 PASS en código; fps no concluyente (sin navegador para perfilar 60 s). Corregidos sus hallazgos: H1 se quita la capa de grano con mix-blend-mode sobre el canvas; H2/H3 la caché del dial guarda su propia capacidad (drawStatic ya no la pisa); H4 la intro muestra el aviso académico; H5 se restaura la regla global de movimiento reducido y el iris se convierte en un fundido. Re-ejecución: typecheck/lint limpios, tests 85/85, build y build:offline "✓ built".
    T5 queda abierto hasta medir `?fps` 60 s en la laptop de la feria (base, vacunación, reto, kiosco, y con movimiento reducido).
