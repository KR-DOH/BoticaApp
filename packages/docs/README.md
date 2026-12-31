# Botica San Juan - Sistema de Gestión Farmacéutica & App Móvil/Web

Bienvenido a **Botica San Juan**, un sistema integral y moderno de gestión farmacéutica y punto de venta (POS) desarrollado bajo arquitectura monorepo con **Node.js, Express, PostgreSQL, Sequelize** y **React Native (Expo)**.

---

## 🚀 Arquitectura del Proyecto

```
BoticaApp/
├── packages/
│   ├── api/          # Backend RESTful API (Node.js, Express, PostgreSQL, Sequelize, JWT)
│   ├── app/          # Frontend App Móvil y Web (React Native, Expo, Redux Toolkit, Paper)
│   └── docs/         # Documentación técnica y guías de uso
```

---

## 📦 Módulos y Funcionalidades

### 1. Backend RESTful API (`packages/api`)
- **Autenticación y Autorización**: JWT con roles (`admin`, `farmaceutico`, `cliente`).
- **Catálogo de Medicamentos**: CRUD completo, búsqueda en tiempo real, filtros por categoría terapéutica y alertas de stock crítico.
- **Punto de Venta (POS) & Ventas**: Transacciones ACID con descuento atómico de stock, cálculo de subtotales, IGV (18%) y generación de comprobante electrónico (`B001-XXXXXXXX`).
- **Recetas Médicas Digitales**: Control de prescripciones, diagnóstico, médico tratante y flujo de despacho.
- **Proveedores Farmacéuticos**: Directorio de laboratorios y distribuidores vinculados al inventario.
- **Reportes & Exportación**:
  - Analítica con tendencias mensuales, ventas por categoría y ranking de productos más vendidos.
  - **Exportación a Excel (`.xlsx`)** con formato corporativo usando ExcelJS.
  - **Exportación a PDF** oficial con membrete y tablas estructuradas usando PDFKit.
  - **Exportación a CSV** estructurado para auditorías.
- **Documentación Swagger / OpenAPI 3.0**: Disponible en `http://localhost:3000/api-docs`.
- **Testing**: Suite automatizada con **Jest** y **Supertest** (19 pruebas de integración).

### 2. Frontend Móvil & Web (`packages/app`)
- **Portal Informativo (Landing Page)**: Hero interactivo con degradados, carrusel de productos destacados, servicios de salud, testimonios, métricas de empresa y pie de página.
- **Dashboard Ejecutivo**: KPIs financieros en tiempo real, alertas de stock bajo y accesos rápidos a módulos clave.
- **Punto de Venta (POS) Interactivo**: Carrito de compras reactivo, cálculo de impuestos, métodos de pago múltiples (Efectivo, Tarjeta, Yape, Plin) y emisión de ticket digital.
- **Gestión de Inventario**: Catálogo con chips de categoría, badges de stock y modal de alta/edición de medicamentos.
- **Recetas Médicas**: Gestión de prescripciones y dispensación en farmacia.
- **Proveedores**: Directorio con llamadas y correos de contacto directos.
- **Reportes Visuales**: Gráficos interactivos de líneas (ventas mensuales), gráficos circulares y descargas en 1 tap.
- **Drawer de Navegación Premium**: Menú lateral moderno con avatar, rol y badge de productos en carrito.

---

## 🛠️ Puesta en Marcha

### Prerrequisitos
- Node.js (v18+)
- PostgreSQL 16
- Yarn o npm

### 1. Inicialización y Carga de Datos (Seed)
```bash
# Navegar al backend
cd packages/api

# Ejecutar el semillero de datos
node seed.js
```

### 2. Iniciar la API REST
```bash
cd packages/api
npm start
# API escuchando en http://localhost:3000
# Swagger UI en http://localhost:3000/api-docs
```

### 3. Ejecutar Pruebas Automatizadas
```bash
npx jest packages/api/tests/api.test.js --runInBand
```

### 4. Iniciar la Aplicación Móvil / Web (Expo)
```bash
cd packages/app
npm run web
# O expo start para probar en iOS / Android / Web
```

---

## 🔐 Credenciales de Acceso Demo

| Rol | Correo Electrónico | Contraseña |
|---|---|---|
| **Administrador** | `admin@botica.com` | `123456` |
| **Farmacéutico** | `farmaceutico@botica.com` | `123456` |
| **Cliente** | `cliente@botica.com` | `123456` |
