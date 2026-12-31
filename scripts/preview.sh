#!/usr/bin/env bash
# Zed no tiene navegador integrado: abre una ventana sin barras con la app y
# usa KWin para acomodar Zed a la izquierda (60%) y la vista previa a la derecha.
# Uso: ./scripts/preview.sh [url]
set -euo pipefail
URL="${1:-http://localhost:19006}"
TMP="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
CHROME="$(command -v chromium || ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux64/chrome 2>/dev/null | sort -V | tail -1 || true)"
[ -n "$CHROME" ] || { echo "No hay Chromium; abro el navegador por defecto." >&2; exec xdg-open "$URL"; }

# Un perfil por URL: cada vista es un proceso propio que KWin identifica por PID.
PROFILE="$HOME/.local/share/botica-preview/$(printf '%s' "$URL" | md5sum | cut -c1-8)"
find_pid() { pgrep -f -- "--user-data-dir=$PROFILE( |\$)" | head -1 || true; }
PID="$(find_pid)"
if [ -z "$PID" ]; then
  setsid -f "$CHROME" --user-data-dir="$PROFILE" --app="$URL" --ozone-platform=wayland \
    --no-first-run --no-default-browser-check --test-type --disable-features=Translate >/dev/null 2>&1
  sleep 4
  PID="$(find_pid)"
fi

JS="$TMP/botica-tile.js"
cat > "$JS" <<JSEOF
const wins = workspace.windowList();
const preview = wins.find(w => w.pid === ${PID:-0} && w.normalWindow);
const zed = wins.find(w => String(w.resourceClass).toLowerCase().includes("zed") && w.normalWindow);
function place(w, fx, fw, area) {
  w.setMaximize(false, false);
  w.frameGeometry = { x: area.x + Math.round(area.width * fx), y: area.y,
                      width: Math.round(area.width * fw), height: area.height };
}
if (preview) {
  const area = workspace.clientArea(KWin.MaximizeArea, preview);
  if (zed) { zed.desktops = preview.desktops; place(zed, 0, 0.6, area); workspace.activeWindow = zed; }
  place(preview, 0.6, 0.4, area);
  workspace.raiseWindow(preview);
}
print("botica-tile preview=" + !!preview + " zed=" + !!zed);
JSEOF
NAME="botica-tile-$$"
ID="$(qdbus6 org.kde.KWin /Scripting org.kde.kwin.Scripting.loadScript "$JS" "$NAME")"
qdbus6 org.kde.KWin "/Scripting/Script$ID" org.kde.kwin.Script.run >/dev/null
sleep 1
qdbus6 org.kde.KWin /Scripting org.kde.kwin.Scripting.unloadScript "$NAME" >/dev/null
