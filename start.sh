#!/usr/bin/env bash
# Mini Todo masaüstü uygulamasını başlatır.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

# 1) Paketlenmiş sürüm varsa onu kullan
if [ -x "$DIR/dist/linux-unpacked/mini-todo" ]; then
  exec "$DIR/dist/linux-unpacked/mini-todo" --no-sandbox "$@"
fi

# 2) Yoksa Electron ile çalıştır
if [ -x "$DIR/node_modules/electron/dist/electron" ]; then
  exec "$DIR/node_modules/electron/dist/electron" --no-sandbox "$DIR" "$@"
fi

echo "Electron bulunamadı. Önce: npm install" >&2
exit 1
