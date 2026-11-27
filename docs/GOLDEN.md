# GOLDEN — valores de referencia (copiados del informe; no modificar sin orden)

Fuente: `Proyecto_Feria_Ecuaciones_SIR.docx.md`. N=1000, S0=999, I0=1, R0=0.

## Tabla 4 — Euler, h=1 día, β=0,30, γ=0,10
| n | S | I | R |
|---|---|---|---|
| 0 | 999,0000 | 1,0000 | 0,0000 |
| 1 | 998,7003 | 1,1997 | 0,1000 |
| 2 | 998,3409 | 1,4392 | 0,2200 |
| 3 | 997,9098 | 1,7263 | 0,3639 |
| 4 | 997,3930 | 2,0705 | 0,5365 |

## Tabla 5 — RK4, h=0,1, β=0,30, γ=0,10 (redondeado al entero)
| Día | S | I | R |
|---|---|---|---|
| 0 | 999 | 1 | 0 |
| 10 | 990 | 7 | 3 |
| 20 | 926 | 49 | 25 |
| 30 | 652 | 206 | 142 |
| 38 (pico) | 332 | 301 | 367 |
| 50 | 135 | 197 | 668 |
| 60 | 87 | 100 | 813 |
| 80 | 64 | 21 | 915 |
| 100 | 60 | 4 | 936 |
| 160 | 59 | 0 | 941 |

## Verificación analítica
- S_pico = N/ℛ₀ = 1000/3 ≈ 333 (simulado ≈ 332).
- Tamaño final: S∞≈59,5; R∞≈940,5; ln(S∞/S0)≈−2,821 vs −ℛ₀·R∞/N≈−2,822.
- S+I+R = 1000 en todo paso.

## Tabla 6 — sensibilidad (RK4)
| β | γ | ℛ₀ | Día pico | Máx. I | Total infectados |
|---|---|---|---|---|---|
| 0,20 | 0,10 | 2,0 | 68 | 154 | 797 |
| 0,30 | 0,10 | 3,0 | 38 | 301 | 941 |
| 0,40 | 0,10 | 4,0 | 27 | 404 | 980 |
| 0,50 | 0,10 | 5,0 | 21 | 478 | 993 |
| 0,30 | 0,15 | 2,0 | 45 | 154 | 797 |
| 0,30 | 0,25 | 1,2 | 81 | 16 | 318 |

## Tabla 7 — vacunación (β=0,30, γ=0,10; S0=999(1−p), R0=999p)
| p | ℛₑ | Día pico | Máx. I | Total infectados |
|---|---|---|---|---|
| 0 % | 3,0 | 38 | 301 | 941 |
| 40 % | 1,8 | 74 | 72 | 441 |
| 60 % | 1,2 | 153 | 7 | 130 |
| 70 % | 0,9 | sin pico | 1 | 9 |

Umbral de inmunidad colectiva (ℛ₀=3): 1 − 1/3 ≈ 66,7 %. Sarampión (ℛ₀ 12–18): ≈ 92–94 %.

## Tolerancias para tests
Euler (Tabla 4): ±1e-4. RK4 (Tablas 5–7): comparar tras redondear al entero; día de pico ±1.
