# Build mesin Rust (game_wasm) menjadi WASM untuk browser. Jalankan dari folder proyek.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
wasm-pack build game_wasm --release --target no-modules --out-dir ../public/pkg
if ($LASTEXITCODE -ne 0) { throw 'wasm-pack gagal' }
$b = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PSScriptRoot\public\pkg\game_wasm_bg.wasm"))
Set-Content -NoNewline -Encoding ascii "$PSScriptRoot\public\pkg\game_wasm_b64.js" "window.VV_WASM_B64='$b';"
Write-Host 'Selesai. Buka public/index.html (atau cargo run di folder server).'
