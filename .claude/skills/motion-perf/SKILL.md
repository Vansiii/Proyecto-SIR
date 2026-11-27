---
name: motion-perf
description: Reglas y checklist para animaciones, transiciones y efectos (Motion + PixiJS) con presupuesto de 60 fps. Úsala al crear o modificar cualquier efecto visual, componente animado o el loop de la simulación.
---

# motion-perf

## Reparto de responsabilidades
- **Motion** → UI: paneles, sliders con resorte, contadores, cambio de escenario (`AnimatePresence`, `layout`).
- **Pixi** → simulación: 1000 puntos (`ParticleContainer`), estelas, anillos de contagio, brillo, curvas.
- Motion **nunca** mueve los 1000 puntos. Pixi lee el store en su `ticker`; **cero `setState` por frame**.
- GSAP solo para timelines/scroll de la intro, y solo si está registrado en el doc de la tarea.

## Presupuesto y medición
- Objetivo: 60 fps, 1000 partículas + efectos, en la laptop de la feria. Mide con el ticker de Pixi (fps medio y mínimo en 60 s); no declares "fluido" sin cifra.
- Pixi v8 `ParticleContainer`/`Particle` está marcado como estable pero experimental: valida el comportamiento tras cada actualización de versión.
- Filtros costosos (blur, glow) con degradación automática si el fps cae bajo 45.

## Checklist por efecto
- [ ] Significa algo (contagio, pico, inmunidad, umbral, capacidad hospitalaria).
- [ ] Limpia tickers, listeners y texturas al desmontar (sin fugas).
- [ ] Respeta `prefers-reduced-motion` (versión estática o atenuada).
- [ ] Contraste AA en texto y controles; el color no es el único portador de información (S/I/R también por forma o etiqueta).
- [ ] Probado en `npm --prefix web run preview` sin red.

## Efectos del plan
Anillo + estela al contagiarse un punto · ECG con resplandor en I(t) y destello en el pico · escudo verde que se cierra al cruzar `1 − 1/ℛ₀` · temperatura de color según ℛₑ · línea de capacidad hospitalaria que pulsa al excederse · contadores giratorios · modo atracción (kiosco).
