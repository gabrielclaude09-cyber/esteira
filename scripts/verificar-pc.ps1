# Verifica se o PC tem tudo para rodar a esteira. Uso (PowerShell, na pasta esteira):
#   powershell -ExecutionPolicy Bypass -File scripts\verificar-pc.ps1
$falta = @()
function Ok($nome, $txt) { Write-Host ("[OK]    " + $nome + "  " + $txt) -ForegroundColor Green }
function Falta($nome, $como) { Write-Host ("[FALTA] " + $nome + "  ->  " + $como) -ForegroundColor Red; $script:falta += $nome }
function Tem($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

# Node.js 20 ou mais novo
if (Tem "node") {
  $v = (node -v).Trim(); $maior = [int]($v.TrimStart("v").Split(".")[0])
  if ($maior -ge 20) { Ok "Node.js" $v } else { Falta "Node.js" "versao $v e antiga: winget install OpenJS.NodeJS.LTS" }
} else { Falta "Node.js" "winget install OpenJS.NodeJS.LTS" }
if (Tem "npm") { Ok "npm" (npm -v) } else { Falta "npm" "vem junto com o Node.js" }

# Git (traz o Git Bash, usado pelos scripts .sh)
if (Tem "git") { Ok "Git" (git --version) } else { Falta "Git" "winget install Git.Git" }
$bash = Join-Path $env:ProgramFiles "Git\bin\bash.exe"
if (Test-Path $bash) { Ok "Git Bash" $bash } else { Falta "Git Bash" "vem junto com o Git (winget install Git.Git)" }

# Python 3 com numpy e Pillow (som, tempos, thumbnail)
$py = $null
foreach ($c in @("python", "py")) { if (Tem $c) { $out = & $c --version 2>&1; if ("$out" -match "Python 3") { $py = $c; break } } }
if ($py) {
  Ok "Python" (& $py --version 2>&1)
  & $py -c "import numpy, PIL" 2>$null
  if ($LASTEXITCODE -eq 0) { Ok "numpy + Pillow" "" } else { Falta "numpy + Pillow" "$py -m pip install numpy pillow" }
} else { Falta "Python 3" "winget install Python.Python.3.12  (feche e abra o PowerShell depois)" }

# ffmpeg (vozes, som, versao de celular)
if (Tem "ffmpeg") { Ok "ffmpeg" ((ffmpeg -version | Select-Object -First 1)) } else { Falta "ffmpeg" "winget install Gyan.FFmpeg  (feche e abra o PowerShell depois)" }

# Chave do Gemini (vozes). Nunca cole a chave no chat.
if ($env:GEMINI_API_KEY) { Ok "GEMINI_API_KEY" "definida (nao mostro o valor)" } else { Falta "GEMINI_API_KEY" 'setx GEMINI_API_KEY "SUA_CHAVE"  (pegue em aistudio.google.com; feche e abra o PowerShell depois)' }

# Claude Code
if (Tem "claude") { Ok "Claude Code" (claude --version 2>&1) } else { Write-Host "[INFO]  Claude Code no terminal nao encontrado. Se for usar o app do Claude para desktop (aba Code), pode ignorar." -ForegroundColor Yellow }

# Placa de video (so informativo)
$gpu = (Get-CimInstance Win32_VideoController | Select-Object -ExpandProperty Name) -join ", "
Write-Host ("[INFO]  Placa de video: " + $gpu) -ForegroundColor Yellow

Write-Host ""
if ($falta.Count -eq 0) { Write-Host "Tudo pronto." -ForegroundColor Green } else { Write-Host ("Falta instalar: " + ($falta -join ", ")) -ForegroundColor Red }
