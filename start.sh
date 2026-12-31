#!/bin/bash
cd /home/khriz/Proyectos/BoticaApp

echo "Iniciando Backend..."
node packages/api/server.js > /tmp/botica_api.log 2>&1 &

echo "Iniciando Frontend (Expo Web)..."
(cd packages/app && node ../../node_modules/expo/bin/cli start --web) > /tmp/botica_app.log 2>&1 &

echo "Esperando inicio de servicios (6 segundos)..."
sleep 6

echo "Abriendo navegador..."
xdg-open http://localhost:19006 || xdg-open http://localhost:8081

echo "Listo. Logs en /tmp/botica_api.log y /tmp/botica_app.log"
