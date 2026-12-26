# MACHINE : poste Windows. Copie la cle publique ed25519 vers le Beelink.
# (fichier en ASCII pur : PowerShell 5.1 lit mal l'UTF-8 sans BOM)
# Usage : powershell -ExecutionPolicy Bypass -File .\scripts\windows-copier-cle.ps1 -User oli
param([string]$User = "oli", [string]$Hote = $(if ($env:DUENDER_HOTE) { $env:DUENDER_HOTE } else { "duender.local" }))
$pub = "$env:USERPROFILE\.ssh\id_ed25519.pub"
if (-not (Test-Path $pub)) { Write-Error "Cle absente : $pub"; exit 1 }
Write-Host "Copie de la cle vers $User@$Hote - entre ton mot de passe Debian quand demande."
$distant = 'mkdir -p ~/.ssh; chmod 700 ~/.ssh; tr -d ''\015'' >> ~/.ssh/authorized_keys; chmod 600 ~/.ssh/authorized_keys'
Get-Content $pub | ssh "$User@$Hote" $distant
if ($LASTEXITCODE -eq 0) { Write-Host "OK : cle installee." } else { Write-Host "ECHEC (code $LASTEXITCODE). Mauvais nom d'utilisateur? Relance avec -User NOM" }
