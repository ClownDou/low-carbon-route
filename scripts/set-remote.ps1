# set-remote.ps1 - configure GitHub remote with a token, then push
# Usage: cd into the project folder, then:
#   powershell -ExecutionPolicy Bypass -File .\scripts\set-remote.ps1
# ASCII-only on purpose: Windows PowerShell 5.1 reads non-BOM UTF-8 files as ANSI and breaks.

$ErrorActionPreference = 'Stop'

Write-Host ""
Write-Host "Paste your GitHub Personal Access Token (input hidden), then press Enter:" -ForegroundColor Yellow
$sec = Read-Host -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try {
    $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
$token = $token.Trim()

if ($token -notmatch '^(ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})$') {
    Write-Host "ERROR: token format invalid. It must start with ghp_ or github_pat_ and contain no spaces." -ForegroundColor Red
    exit 1
}

git remote set-url origin "https://ClownDou:$token@github.com/ClownDou/low-carbon-route.git"
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: git remote set-url failed" -ForegroundColor Red
    exit 1
}
Write-Host "OK: remote URL configured (with token)" -ForegroundColor Green

Write-Host "Pushing to GitHub ..." -ForegroundColor Cyan
git -c credential.helper= push -u origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: code pushed to https://github.com/ClownDou/low-carbon-route" -ForegroundColor Green
} else {
    Write-Host "FAILED: copy the error above and send it back" -ForegroundColor Red
}
