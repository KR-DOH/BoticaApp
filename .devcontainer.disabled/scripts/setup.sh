#!/usr/bin/env bash
set -e

echo ""
echo "╔═══════════════════════════════════════════════════╗"
echo "║   🌿 BoticaApp - Setup del Contenedor de Dev      ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""

# ── 1. Instalar pnpm si no existe ──────────────────────
if ! command -v pnpm &> /dev/null; then
  echo "📦 Instalando pnpm..."
  npm install -g pnpm@latest --silent
fi

echo "📦 pnpm versión: $(pnpm --version)"

# ── 2. Instalar dependencias del monorepo ──────────────
echo ""
echo "📥 Instalando dependencias del monorepo..."
cd /workspace
pnpm install --ignore-scripts --frozen-lockfile 2>/dev/null || pnpm install --ignore-scripts

# ── 3. Esperar a PostgreSQL ────────────────────────────
echo ""
echo "⏳ Esperando a que PostgreSQL esté listo..."
until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" 2>/dev/null; do
  sleep 2
done
echo "✅ PostgreSQL listo en $DB_HOST:$DB_PORT"

# ── 4. Sincronizar base de datos ───────────────────────
echo ""
echo "🗄️  Sincronizando esquema de la base de datos..."
cd /workspace
node -e "
const { sequelize, initDatabase } = require('./packages/api/config/database');
(async () => {
  await initDatabase();
  await sequelize.sync({ alter: true });
  console.log('✅ Base de datos sincronizada');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(0); });
" 2>/dev/null || echo "⚠️  DB sync se ejecutará al iniciar el servidor"

echo ""
echo "╔═══════════════════════════════════════════════════╗"
echo "║   ✅ Entorno listo. Comandos disponibles:          ║"
echo "║                                                   ║"
echo "║   pnpm start:api    → API en :3000                ║"
echo "║   pnpm start:app    → Expo Web en :8081           ║"
echo "║   pnpm dev:api      → API con nodemon (hot reload) ║"
echo "║                                                   ║"
echo "║   🗄️  pgAdmin UI  → http://localhost:5050          ║"
echo "║   📖 Swagger UI   → http://localhost:3000/api-docs ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""
