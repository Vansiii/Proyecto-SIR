# Genera Simulador-SIR-offline.zip: un index.html autocontenido (abre con doble clic, sin red) + LEEME.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
npm --prefix "$root/web" run build:offline
$out = Join-Path $root 'Simulador-SIR-offline'
Remove-Item $out, "$out.zip" -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory $out | Out-Null
Copy-Item "$root/web/dist-offline/index.html" $out
@"
Simulador SIR - copia sin conexion
1. Abra index.html con doble clic (Chrome, Edge o Firefox).
2. Modo kiosco: agregue ?kiosk al final de la direccion. Medir fps: agregue ?fps.
3. Saltar la introduccion: ?nointro
"@ | Set-Content -Encoding UTF8 (Join-Path $out 'LEEME.txt')
Compress-Archive -Path "$out/*" -DestinationPath "$out.zip"
Remove-Item $out -Recurse -Force
Write-Host "Listo: $out.zip"
