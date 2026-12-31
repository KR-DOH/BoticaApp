#!/bin/bash
echo "Deteniendo Expo y Node..."
pkill -f "expo"
pkill -f "server.js"
pkill -f "yarn workspace"
echo "Servicios de BoticaApp detenidos."
