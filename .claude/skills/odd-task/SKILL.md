---
name: odd-task
description: Crea o actualiza el documento de tarea ODD (odd/tasks/<feature>.md) para trabajo grande, antes de la primera escritura de código. Úsala cuando odd-classify devuelva tamaño grande.
---

# odd-task

1. Copia `odd/tasks/_TEMPLATE.md` a `odd/tasks/<feature-kebab>.md`.
2. **Log L1** = la petición original, literal.
3. **Specs**: numera S1…Sn con cadenas, mensajes y ejemplos exactos y su criterio de aceptación ejecutable.
4. **Tasks**: una línea por tarea con ID estable, spec vinculada, ruta y commit. Cada unidad lleva línea `Risk`. Una unidad con riesgo alto va en **su propio commit** y se verifica sola.
5. Registra el runner real (no inventes uno) y las dependencias nuevas con su motivo.
6. Dilo en una línea: "Creé `odd/tasks/<feature>.md` con N tareas."

## Durante el trabajo
- Marca `[x]` solo con **resultado observado** (comando + salida pegada en el Log). Un check no es aprobación ni revisión.
- Cambio de requisito → reescribe solo la spec afectada y reabre solo su tarea.
- Correcciones, evidencia y decisiones → se **añaden** al Log, no se reescriben.
- Los hallazgos de revisión no amplían el alcance sin autorización del usuario.

## Reanudar
Lee el documento completo, reconcilia con el código (`git diff`) y la evidencia, y continúa por la primera tarea abierta. Pasa a los subagentes la **ruta del documento**, nunca una paráfrasis de la petición.
