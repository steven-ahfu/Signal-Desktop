param(
  [string]$Subject = "CN=Signal Desktop Dev",
  [string]$OutputPath = "$HOME\signal-desktop-dev-signing.pfx",
  [string]$Password = "changeit"
)

$ErrorActionPreference = "Stop"

Import-Module Microsoft.PowerShell.Security

$resolvedOutput = [System.IO.Path]::GetFullPath(
  [System.Environment]::ExpandEnvironmentVariables($OutputPath)
)
$outputDir = Split-Path -Parent $resolvedOutput

if (-not (Test-Path $outputDir)) {
  New-Item -ItemType Directory -Path $outputDir | Out-Null
}

$securePassword = ConvertTo-SecureString -String $Password -Force -AsPlainText

$cert = New-SelfSignedCertificate `
  -Type CodeSigningCert `
  -Subject $Subject `
  -CertStoreLocation "Cert:\CurrentUser\My" `
  -HashAlgorithm "SHA256"

Export-PfxCertificate `
  -Cert $cert `
  -FilePath $resolvedOutput `
  -Password $securePassword | Out-Null

$thumbprint = $cert.Thumbprint
$bashOutput = $resolvedOutput -replace '\\', '/'
$bashOutput = $bashOutput -replace '^([A-Za-z]):', '/mnt/$([string]$Matches[1]).ToLower()'

Write-Host ""
Write-Host "Created self-signed code-signing certificate."
Write-Host "Thumbprint: $thumbprint"
Write-Host "PFX: $resolvedOutput"
Write-Host ""
Write-Host "PowerShell env setup:"
Write-Host "`$env:SIGN_WINDOWS_SCRIPT='/mnt/c/WinProjects/Signal-Desktop/sign-windows.sh'"
Write-Host "`$env:SIGN_PFX_FILE='$resolvedOutput'"
Write-Host "`$env:SIGN_PFX_PASSWORD='$Password'"
Write-Host ""
Write-Host "Git Bash-compatible PFX path:"
Write-Host $bashOutput
