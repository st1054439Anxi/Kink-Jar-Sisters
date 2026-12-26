# Kink Jar by ANXI · local session only
$ErrorActionPreference = "Stop"
$previous = @($env:JAR_ENDPOINT, $env:JAR_MODEL, $env:JAR_API_KEY)
$endpoint = Read-Host "Full Chat Completions URL (https or loopback)"
$model = Read-Host "Model name"
$secret = Read-Host "API key (leave empty for unauthenticated local model)" -AsSecureString
try {
  $env:JAR_ENDPOINT = $endpoint
  $env:JAR_MODEL = $model
  $env:JAR_API_KEY = [System.Net.NetworkCredential]::new("",$secret).Password
  & node (Join-Path $PSScriptRoot "bridge.cjs")
} finally {
  $secret.Dispose()
  $env:JAR_ENDPOINT, $env:JAR_MODEL, $env:JAR_API_KEY = $previous
  $previous = $null
}
