# ODD en este repo

Organic-Driven Development (ODD): flujo para trabajar con agentes de IA donde la planificación y la verificación escalan con la claridad y el riesgo de la tarea.

Origen: documentación pública de Gentle AI (https://github.com/Gentleman-Programming/gentle-ai, `docs/usage.md` e `intended-usage.md`). Este harness es una adaptación manual, **no** instala Gentle AI.

Lo tomado de la fuente: protocolo, prueba de reanudación (petición + `git diff`), lista de riesgo alto, verificador independiente, test-first por defecto, documento de tarea con Specs / Tasks / Log.

Adaptaciones propias (no vienen de la fuente): la plantilla literal `odd/tasks/_TEMPLATE.md`, la sintaxis de la línea `Risk`, y los riesgos altos específicos del proyecto (golden, contratos solver↔store↔stage, loop de animación, build offline). La fuente no especifica la profundidad de verificación por tipo de riesgo; la define `.claude/skills/odd-verify`.

Documentos de trabajo: `odd/tasks/<feature>.md`, uno por trabajo grande.
