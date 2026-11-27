---
name: sir-golden
description: Valida el solver SIR (Euler/RK4) y cualquier número mostrado en la UI contra docs/GOLDEN.md. Úsala al tocar solver, parámetros, escenarios o el panel de verificación.
---

# sir-golden

Un número incorrecto frente al jurado es el peor fallo posible. Esta skill es la red de seguridad.

## Cuándo
Cualquier cambio en `web/src/solver/`, `web/src/scenarios/`, parámetros por defecto o texto/valores del panel de verificación. Es **riesgo alto (datos)**.

## Test mínimo requerido (`web/src/solver/solver.test.ts`)
- Euler h=1 reproduce la Tabla 4 (±1e-4).
- RK4 h=0,1 reproduce la Tabla 5 en los días listados (redondeo al entero).
- Pico base: día 38, I≈301, S≈332 en el pico; `|S_pico − N/ℛ₀| < 2`.
- Tamaño final: `|ln(S∞/S0) + ℛ₀·R∞/N| < 0,005`.
- Conservación: `|S+I+R − N| < 1e-9` en cada paso (RK4).
- Tabla 6 y Tabla 7: día de pico (±1), máx. I y total infectados (redondeados).
- Vacunación: `S0 = 999(1−p)`, `R0 = 999p`; con p=70 % no hay pico (ℛₑ<1).

## Reglas
- Escribe el test **primero** y obsérvalo en RED.
- Si un golden no se reproduce, el **código** está mal, no el golden. Para cambiar un golden hace falta orden explícita del usuario.
- Los valores mostrados en UI salen del solver; jamás se escriben a mano en componentes.
- Reporta la salida real de `npm --prefix web test`.
