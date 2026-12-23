#!/usr/bin/env bash
# Mini Todo'yu kullanıcı menüsüne ve masaüstüne kısayol olarak kurar.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$HOME/.local/share/applications"
DESKTOP_DIR="$HOME/Desktop"
mkdir -p "$APP_DIR"

cat > "$APP_DIR/mini-todo.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Mini Todo
Comment=Günlük iş takibi ve hatırlatıcılar
Exec=$DIR/start.sh
Icon=$DIR/assets/icon.png
Terminal=false
Categories=Utility;
StartupWMClass=mini-todo
EOF
chmod +x "$APP_DIR/mini-todo.desktop"

if [ -d "$DESKTOP_DIR" ]; then
  cp "$APP_DIR/mini-todo.desktop" "$DESKTOP_DIR/mini-todo.desktop"
  chmod +x "$DESKTOP_DIR/mini-todo.desktop"
  # KDE/GNOME masaüstü kısayolunu güvenilir işaretle (varsa)
  command -v gio >/dev/null 2>&1 && gio set "$DESKTOP_DIR/mini-todo.desktop" metadata::trusted true 2>/dev/null || true
fi

command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APP_DIR" >/dev/null 2>&1 || true
echo "Kuruldu: $APP_DIR/mini-todo.desktop"
