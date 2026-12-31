param(
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$key = Join-Path $env:USERPROFILE ".ssh\id_ed25519"
$target = "deploy@135.106.192.125"
$url = "https://diablo3.135.106.192.125.nip.io/"

if (-not $SkipBuild) {
  & node (Join-Path $PSScriptRoot "build.mjs")
  if ($LASTEXITCODE -ne 0) { throw "build failed" }
}

$index = Join-Path $root "showcase\index.html"
if (-not (Test-Path $index)) { throw "showcase/index.html not found — run build first" }

& ssh -o StrictHostKeyChecking=accept-new -i $key $target "mkdir -p /home/deploy/showcase/diablo3"
if ($LASTEXITCODE -ne 0) { throw "ssh mkdir failed" }

& scp -i $key -r "$root\showcase\*" "${target}:/home/deploy/showcase/diablo3/"
if ($LASTEXITCODE -ne 0) { throw "scp failed" }

& ssh -i $key $target "chmod -R o+rX /home/deploy/showcase/diablo3 && chmod o+x /home/deploy"
if ($LASTEXITCODE -ne 0) { throw "ssh chmod failed" }

$code = & curl.exe -sk -o NUL -w "%{http_code}" $url
Write-Host "deployed: $url -> HTTP $code"
if ($code -ne "200") { throw "unexpected HTTP $code" }
