# Simulador SIR — Feria Facultativa

Web interactiva del modelo SIR (UAGRM, Ecuaciones Diferenciales, Grupo 31). Todo el código está en `web/`.

## Comandos
`npm --prefix web install` · `dev` · `test` · `typecheck` · `lint` · `build` · `preview` · `build:offline`

## Para el día de la feria
- **Sin red:** `powershell scripts/pack-offline.ps1` crea `Simulador-SIR-offline.zip` con un `index.html` que abre con doble clic.
- **Parámetros de URL:** `?kiosk` ciclo automático en pantalla completa (se detiene al tocar y vuelve tras 30 s) · `?fps` muestra fps (medio y mínimo) · `?nointro` salta la introducción.
- **Atajos:** Esc sale del modo kiosco.
- **Medir rendimiento (pendiente en la laptop real):** abrir con `?fps`, dejar 60 s con la reproducción en marcha y anotar «medio» y «mín». Si `nivel` > 0, los efectos se degradaron.

Valores hipotéticos con fines académicos; no predicen un brote real.
