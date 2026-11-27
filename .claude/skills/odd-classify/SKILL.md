---
name: odd-classify
description: Clasifica una petición ODD antes de escribir código — tamaño (inline vs documento de tarea) y riesgo (¿verificador independiente?). Úsala al inicio de cualquier cambio que no sea solo lectura.
---

# odd-classify

Responde en 3 líneas máximo antes de tocar código.

## 1. ¿Solo lectura?
Explicar, investigar o proponer → no edites. Fin.

## 2. Tamaño (prueba de reanudación)
¿Alguien podría retomar el trabajo con **la petición + `git diff`**?
- Sí, y lo entiendo, y el riesgo es contenido → **pequeño**: inline, sin subagentes ni documento.
- No (varias sesiones, esperas externas, requisitos que no sobreviven a compactar) → **grande**: usa `odd-task` antes de la primera escritura.
Nunca decidas por número de archivos, líneas o tareas. ~400 líneas por unidad es solo una heurística de planificación.

## 3. Riesgo (eje independiente)
Alto si el cambio toca alguno de:
- **datos**: `docs/GOLDEN.md`, escenarios, parámetros por defecto
- **seguridad**: secretos, entrada del usuario sin validar
- **contratos**: tipos entre `solver` ↔ `store` ↔ `stage`
- **concurrencia**: loop `requestAnimationFrame`/ticker, workers
- **entrega**: build, modo offline, despliegue, kiosco
- **sin test** que detecte una regresión de lo que se cambia

Si no puedes evaluarlo, **trátalo como alto**.

## 4. Salida
`Tamaño: pequeño|grande · Riesgo: bajo|alto(<tipo>) · Ruta: inline|documento|+verifier · Test-first: sí|no(<motivo>)`

Riesgo alto → pide verificación independiente (`odd-verify`, agente `verifier`) al cerrar esa unidad. Subagentes solo con motivo nombrado; ante la duda, inline.
