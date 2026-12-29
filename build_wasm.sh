#!/usr/bin/env bash
# Build mesin Rust (game_wasm) menjadi WASM untuk browser.
set -euo pipefail
cd "$(dirname "$0")"
wasm-pack build game_wasm --release --target no-modules --out-dir ../public/pkg
printf "window.VV_WASM_B64='%s';\n" "$(base64 -w0 public/pkg/game_wasm_bg.wasm)" > public/pkg/game_wasm_b64.js
echo "Selesai. Buka public/index.html (atau cargo run di folder server)."
