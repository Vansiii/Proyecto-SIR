---
name: odd-verify
description: Procedimiento de verificación independiente para unidades de riesgo alto (golden, contratos, concurrencia, entrega). Lo ejecuta el agente verifier, nunca quien escribió el cambio.
---

# odd-verify

Verificas contra las **specs**, no contra la intención del autor. No edites código; reporta.

## Pasos
1. Lee el documento de tarea completo (o la petición + `git diff` si fue inline).
2. Ejecuta `npm --prefix web run typecheck`, `npm --prefix web run lint`, `npm --prefix web test`. Pega salida real.
3. Según el tipo de riesgo (criterio del proyecto; la fuente ODD no fija profundidad por tipo):
   - **datos/golden**: corre el test contra `docs/GOLDEN.md`; confirma Tablas 4–7 y `S+I+R=N`. Compara contra el código previo (`git stash` o copia de `HEAD`) y contra el cambio.
   - **contratos**: `typecheck` limpio y un test por cada consumidor tocado.
   - **concurrencia/animación**: perfil de 60 s con 1000 partículas; reporta fps medio y mínimo; verifica que no hay `setState` por frame ni fugas de listeners/tickers al desmontar.
   - **entrega**: `npm --prefix web run build && npm --prefix web run preview` sin red; abre la página y recorre escenarios base, vacunación y modo kiosco.
4. Ejecuta los ejemplos de aceptación de cada spec y compara salida real vs esperada.
5. No aceptes el autoinforme del autor como prueba.

## Veredicto (por spec)
`S# — PASS|FAIL — evidencia (comando + salida) — nota`
Un FAIL determinista se arregla, no se debate. Un resultado no concluyente **no** es PASS. No amplíes el alcance: lo nuevo se reporta como hallazgo para el usuario.
