#!/usr/bin/env bash
# Compile main.blood en WebAssembly, puis fabrique particules.html. Lancer : bash construire.sh
set -euo pipefail
cd "$(dirname "$0")"
blood build --target wasm32-unknown-unknown --emit cdylib -o web/particules.wasm
node outils/fabrique.js
