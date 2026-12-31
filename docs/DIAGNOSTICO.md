# Diagnóstico BoticaApp - 2026-10-02

## Estado del stack
- **Monorepo pnpm** (BoticaApp/packages/{api,app}) con lerna
- **Git**: NO es repositorio (sin historial, sin remote) - acción pendiente: git init + primer commit
- **BD**: PostgreSQL 16-alpine en Docker (botica-postgres :5432) - 6 tablas sincronizadas y seeded (4 usuarios, 11 productos, 3 ventas, 3 recetas)
- **Backend**: Express + Sequelize @ :3000 (Swagger @ /api-docs) → healthy
- **Frontend**: Expo Web @ :8081 (bot dev server) → compilado OK (34 warnings cosméticos)

## Semgrep scan
- server.js: **INFO** - Falta middleware CSRF (csurf) para rutas que mutan estado
- auth.js, database.js, app/src/services/api.js: **0 findings** SAST

## Hallazgos
1. JWT_SECRET en .env es "your_jwt_secret" → cambiarlo por secret real en producción
2. Git no inicializado (hay .gitignore ausente, node_modules potencial rastreado)
3. Expo frontend usa axios sin retry/timeout ni interceptors de refresh
4. No hay rate-limiting en /api/auth (riesgo de brute-force)
5. Falta helmet.morgan/logging estructurado
6. docker-compose.yml solo crea postgres — no hay entorno para backend/frontend

## Próximos pasos recomendados
- Inicializar git con commit limpio
- Adicionar .gitignore (node_modules, .env, dist/)
- Crear pnpm workspaces build y vitest
- Orquestar full con Docker Compose (uno por frontend/back/db con healthchecks)