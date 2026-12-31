#!/usr/bin/env bash
# Corre los tests de la API contra una copia temporal de la base de datos,
# porque la suite crea productos, ventas, proveedores y recetas.
set -euo pipefail
cd "$(dirname "$0")/.."
export DOCKER_HOST=unix:///run/kiri/docker.sock
DB=botica_test_tmp
psql_c() { docker exec botica-postgres "$@"; }
cleanup() { psql_c dropdb -U cris --if-exists --force "$DB"; }
trap cleanup EXIT
cleanup
psql_c createdb -U cris "$DB"
psql_c sh -c "pg_dump -U cris botica_db | psql -q -v ON_ERROR_STOP=1 -U cris -d $DB" >/dev/null
cd packages/api
DB_NAME="$DB" NODE_ENV=test ./node_modules/.bin/jest --runInBand --forceExit "$@"
