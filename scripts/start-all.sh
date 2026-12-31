#!/usr/bin/env bash
# Levanta el stack completo de BoticaApp:
#   1) Base de datos PostgreSQL en Kiri (docker compose)
#   2) API Express (systemd --user botica-api.service)
#   3) App Expo Web (systemd --user botica-web.service)
#
# Uso:
#   ./scripts/start-all.sh          # levanta todo
#   ./scripts/start-all.sh stop     # para API + app (deja la DB)
#   ./scripts/start-all.sh status   # muestra el estado
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UNIT_DIR="$HOME/.config/systemd/user"
API_UNIT="$UNIT_DIR/botica-api.service"
WEB_UNIT="$UNIT_DIR/botica-web.service"
export DOCKER_HOST=unix:///run/kiri/docker.sock

ensure_units() {
  mkdir -p "$UNIT_DIR"

  cat > "$API_UNIT" <<EOF
[Unit]
Description=BoticaApp API (Express)
After=network-online.target

[Service]
Type=simple
WorkingDirectory=$ROOT
Environment=NODE_ENV=development
ExecStart=/usr/bin/node $ROOT/packages/api/server.js
Restart=on-failure
RestartSec=3
StandardOutput=append:$ROOT/logs/api.log
StandardError=append:$ROOT/logs/api.log

[Install]
WantedBy=default.target
EOF

  cat > "$WEB_UNIT" <<EOF
[Unit]
Description=BoticaApp Web (Expo)
After=network-online.target

[Service]
Type=simple
WorkingDirectory=$ROOT/packages/app
Environment=NODE_ENV=development
Environment=EXPO_NO_TYPESCRIPT_SETUP=1
Environment=BROWSER=none
ExecStart=/usr/bin/node $ROOT/packages/app/node_modules/expo/bin/cli start --web --port 8081 --host localhost
Restart=on-failure
RestartSec=3
StandardOutput=append:$ROOT/logs/web.log
StandardError=append:$ROOT/logs/web.log

[Install]
WantedBy=default.target
EOF

  mkdir -p "$ROOT/logs"
  systemctl --user daemon-reload
  systemctl --user enable botica-api.service botica-web.service
}

case "${1:-start}" in
  start)
    echo "==> 1/3 Base de datos (Kiri)..."
    (cd "$ROOT" && docker compose up -d postgres)
    echo "==> 2/3 Unidades systemd --user..."
    ensure_units
    echo "==> 3/3 API + App Web..."
    systemctl --user restart botica-api.service botica-web.service
    sleep 4
    "$0" status
    ;;
  stop)
    systemctl --user stop botica-api.service botica-web.service
    echo "API y App Web detenidas (DB sigue arriba)."
    ;;
  status)
    echo "--- Kiri ---"
    systemctl is-active kiri || true
    docker ps --format '{{.Names}}\t{{.Status}}\t{{.Ports}}' | grep -E 'botica-postgres|NAME' || true
    echo "--- systemd --user ---"
    systemctl --user is-active botica-api.service botica-web.service || true
    echo "--- HTTP ---"
    printf 'API  /api/health : '; curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/health || true
    printf 'API  /api-docs   : '; curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api-docs/ || true
    printf 'Metro :8081      : '; curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8081/ || true
    printf 'Web   :19006     : '; curl -s -o /dev/null -w '%{http_code}\n' http://localhost:19006/ || true
    ;;
  *)
    echo "Uso: $0 [start|stop|status]" >&2
    exit 1
    ;;
esac
