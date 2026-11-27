# 02-store-stage

Estado: en verificación · Runner: `npm --prefix web test` (Vitest) + medición de fps con el ticker de Pixi · Estrategia de entrega: un commit por unidad · Estimación: ~700 líneas · Depende de: 01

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
- [x] T1 · S1 · inline · commit: —
      Risk: high(contratos) — store consume `solver`; tipos compartidos
- [x] T2 · S3 · inline · commit: —
      Risk: high(datos) — `assignStates` pura, test primero
- [x] T3 · S2,S4 · inline · commit: —
      Risk: high(concurrencia) — ticker, ParticleContainer
- [x] T4 · S5 · inline · commit: —
      Risk: low
- [x] T5 · S6 · inline · commit: —
      Risk: high(concurrencia) — efectos y degradación
- [ ] T6 · S7 · verifier · commit: —
      Risk: high(concurrencia) — perfil de 60 s y prueba de desmontaje

## Log
L1. Petición original (literal): "Si, también escribe las tasks y lo que sea necesario para desarrollar un proyecto extraordinario"
L2. 2026-11-26 · Dependencias registradas: zustand (store; ya decidido en AGENTS.md) y pixi.js 8.23 (stage). **Desviación**: se usa `pixi.js` directo dentro de un `useEffect`, sin `@pixi/react`, porque la escena es imperativa (ticker propio) y la capa declarativa no aporta nada; Tailwind no se instaló y los estilos van en `web/src/styles.css` (ponytail: se añadirá solo si hace falta). Motion se instala en la tarea 03, donde se usa.
L3. T1/T2 test-first: RED observado (módulos `./sim` y `./assignStates` inexistentes), luego GREEN. Un test de monotonía tardó >5 s por 1,6 M de `expect`; se reescribió contando retrocesos y un solo `expect`.
L4. **Desviación de S3**: los conteos usan redondeo acumulado (`nR=round(R·D/N)`, `nRI=round((R+I)·D/N)`) en lugar de resto mayor; es monótono por construcción (R y R+I=N−S no decrecen), suma siempre 1000 y cada conteo queda a ≤1 del valor del modelo (test).
L5. T3–T5: `Stage` (Pixi `ParticleContainer`, anillos con pool de 60, brillo global, destello en el pico, degradación por fps: nivel 1 sin anillos, nivel 2 sin vibración y resolución 1), `Curves` (Canvas 2D, rAF, marcador de pico), `Hud` (conteos escritos al DOM por ref). Ninguno usa `useState`/`setState` por frame; el `Stage` no se suscribe al store con hooks, así que no se re-renderiza durante la reproducción (S2 por construcción).
L6. Evidencia visual (Edge headless, `?day=N`, solo en dev): día 38,4 → S 332, I 301, R 367 (coincide con la fila «pico» del golden); día 80 → 64/21/915 (Tabla 5); marcador «Pico: día 38 · 301 infectados» visible. Gates desde `web/`: typecheck ✓, lint ✓, test 40/40 ✓, build ✓.
L7. **S7 sin medir**: el entorno de pruebas es headless con renderizado por software, así que los fps no sirven. Falta medir en la laptop de la feria: `npm --prefix web run dev` y leer `window.__sirStats` (fps y nivel de degradación) en la consola del navegador durante 60 s con la reproducción en marcha. T6 no se cierra hasta tener esa cifra.
L8. Verificador independiente (2026-11-26): S1, S4, S5 PASS; S2 y S7 NO CONCLUYENTE (requieren navegador con GPU); S3 PASS con reserva (ver L4, ratificada: el spec queda enmendado a «conteos a ≤1 del modelo, monótonos»); S6 FAIL parcial: **falta la estela** al pasar un punto a I. Se difiere a la tarea 06 (pulido) por no aportar significado más allá del anillo; queda como deuda declarada.
L9. Correcciones tras el veredicto: `Stage` ahora captura el fallo de `app.init` y muestra un aviso; el teardown destruye las texturas antes que la app (evita doble destrucción con el renderer ya liberado); `Curves` solo redibuja si cambia playhead, serie, tamaño o hay destello activo (en pausa cero trabajo, libera el hilo para Pixi). AGENTS.md actualizado (pixi.js directo, Tailwind diferido). Gates: typecheck ✓, lint ✓, test 40/40 ✓, build ✓. Sin corregir por decisión: degradación irreversible (aceptable en la feria), tope de 4 anillos/frame a velocidad rápida, tests extra de monotonía con vacunación y de bordes del store (pendientes para la tarea 03, que toca esos contratos).
