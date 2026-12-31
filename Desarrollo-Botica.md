# Proyecto App Móvil para Farmacia - Botica San Juan

## 1. Introducción

Este documento describe el diseño y arquitectura para el desarrollo de una aplicación móvil para una farmacia. La aplicación permitirá gestionar productos, ventas, usuarios, recetas y proveedores, garantizando rendimiento, escalabilidad, seguridad y una excelente experiencia de usuario (UI/UX).

Además, contará con módulos específicos para cada vista (gestión, administración, reportes) incluyendo operaciones CRUD completas y exportación de datos en formatos **Excel, CSV y PDF**.

*Agregar módulo de reportes con visualizaciones (gráficos de ventas, stock, inventario, etc.)

> ⚠️ **Nota**: El sistema trabajará con **datos reales**, no se utilizarán mockups ni datos simulados. Esto requiere manejar la persistencia, validación y seguridad de los datos de forma estricta.

---

## 2. Tecnologías y Arquitectura

### 2.1 Tecnologías principales

| Componente           | Tecnología / Herramienta      | Justificación                                                                                   |
|----------------------|-------------------------------|------------------------------------------------------------------------------------------------|
| Frontend (App Móvil) | React Native                  | Desarrollo multiplataforma con un solo código base (iOS y Android).                            |
| Backend (API REST)   | Node.js + Express             | Plataforma rápida, escalable y bien soportada para desarrollo de APIs RESTful.                 |
| Base de Datos        | PostgreSQL                    | Motor relacional con integridad de datos, relaciones complejas y soporte ACID.                 |
| Autenticación        | JWT (JSON Web Tokens)         | Seguridad moderna para autenticación basada en tokens.                                         |
| Caché                | Redis                         | Acelera respuestas frecuentes, reduce la carga del servidor y permite control de sesiones.     |
| UI/UX                | React Native Paper / NativeBase | Diseño moderno, accesible y responsivo.                                                      |

### 2.2 Arquitectura General

- **Frontend (React Native)**: Modular, responsivo, con navegación intuitiva y manejo eficiente del estado (Redux / Context API).
- **Backend (Node.js + Express)**: API REST con arquitectura **MVC** desacoplada.
- **Base de datos relacional (PostgreSQL)**: Gestión estructurada de entidades farmacéuticas.
- **Sistema de caché (Redis)**: Para alto rendimiento en consultas frecuentes.
- **Escalabilidad**: Posibilidad de migrar o escalar backend usando **Django** en el futuro si la complejidad del negocio lo requiere.
- 🧱 **Monorepo**: Dividir el proyecto en monorepo (API + App + Docs) para facilitar la gestión y sincronización de código entre componentes.

---

## 3. Arquitectura y Patrones de Diseño

### 3.1 Patrón MVC (Modelo-Vista-Controlador)

- **Modelo**: Estructura y validación de los datos.
- **Vista**: Componentes visuales de React Native.
- **Controlador**: Lógica de negocio y enlace entre vista y modelo.

### 3.2 Capas del Backend

- **Rutas**: Definición de endpoints RESTful.
- **Controladores**: Validación de entrada y lógica de respuesta.
- **Servicios**: Reglas de negocio, procesos intermedios.
- **Repositorios / Modelos**: Acceso a base de datos usando ORM (Sequelize).
- **Middlewares**: Seguridad (auth), validaciones, manejo de errores, logging.

---

## 3.3 Testing

🧪 Agregar testing (Jest, Supertest) unitario y de integración para asegurar la calidad del código y prevenir regresiones.

---

## 4. Diseño de Base de Datos (PostgreSQL)

### Tablas principales

#### `productos`

| Campo              | Tipo        | Descripción                        |
|--------------------|-------------|------------------------------------|
| id                 | SERIAL PK   | Identificador único                |
| nombre             | VARCHAR     | Nombre del producto                |
| descripcion        | TEXT        | Descripción detallada              |
| precio             | NUMERIC     | Precio unitario                    |
| stock              | INTEGER     | Cantidad disponible                |
| categoria          | VARCHAR     | Tipo o categoría del producto      |
| proveedor_id       | INT FK      | Referencia a la tabla proveedores  |
| fecha_vencimiento  | DATE        | Fecha de vencimiento               |

#### `usuarios`

| Campo              | Tipo        | Descripción                         |
|--------------------|-------------|-------------------------------------|
| id                 | SERIAL PK   | Identificador único                 |
| nombre             | VARCHAR     | Nombre completo                     |
| email              | VARCHAR     | Email único                         |
| contraseña_hash    | VARCHAR     | Contraseña en formato hash          |
| rol                | VARCHAR     | Rol del usuario (cliente, admin...)|

#### `ventas`

| Campo              | Tipo        | Descripción                         |
|--------------------|-------------|-------------------------------------|
| id                 | SERIAL PK   | Identificador único                 |
| usuario_id         | INT FK      | Cliente que realiza la compra       |
| fecha              | TIMESTAMP   | Fecha de la transacción             |
| total              | NUMERIC     | Total monetario                     |
| metodo_pago        | VARCHAR     | Efectivo, tarjeta, etc.             |

#### `recetas`

| Campo              | Tipo        | Descripción                         |
|--------------------|-------------|-------------------------------------|
| id                 | SERIAL PK   | Identificador único                 |
| usuario_id         | INT FK      | Cliente al que pertenece            |
| detalles           | TEXT        | Medicamentos y dosis                |
| fecha_emision      | DATE        | Fecha de emisión                    |

---

## 5. Seguridad y Autenticación

- **JWT**: Tokens para autenticación y autorización en cada solicitud.
- **Cifrado de contraseñas**: Con `bcrypt` u otro algoritmo fuerte.
- **HTTPS**: Uso obligatorio para proteger la información en tránsito.
- **Roles y permisos**: Accesos restringidos por tipo de usuario.
- **Sanitización de entradas**: Prevención de ataques XSS, SQL Injection, etc.
- 🔐 **Profundizar en seguridad**: Implementar OWASP Top 10 (ej. inyección, autenticación rota) y usar Helmet.js para headers de seguridad en Express.

---

## 6. Optimización y Rendimiento

- **Redis**: Cache de respuestas y sesiones.
- **Índices en campos clave**: `nombre`, `fecha`, `usuario_id`.
- **Compresión HTTP**: Gzip y Brotli para reducir tamaño de respuesta.
- **Lazy loading**: Carga bajo demanda de componentes e imágenes.
- **Redux o Zustand**: Gestión óptima del estado de la app.
- **Paginar resultados**: Para evitar sobrecarga al listar grandes volúmenes de datos.

---

## 7. UI/UX y Responsividad

- **Diseño limpio y profesional** con paleta de colores farmacéutica.
- **React Native Paper / NativeBase** para componentes UI.
- **Navegación fluida** con React Navigation (stack, tab, drawer).
- **Diseño accesible**: Colores, contraste, lectores de pantalla.
- **Wireframes y prototipos** con Figma o Adobe XD (ver carpeta `docs/ui/`).

---

## 8. Escalabilidad y Futuro

- **Django REST Framework** como opción alternativa de backend si se requiere más robustez.
- **Contenedores Docker** para backend, base de datos y Redis.
- **Orquestación futura** con Kubernetes si la carga lo requiere.
- **Despliegue en la nube** (AWS/GCP).
- **Microservicios** si se necesita dividir funciones (inventario, ventas, usuarios).
- **Monitorización y logs** con New Relic, Sentry o Datadog.

---

## 9. Migraciones y Sincronización Automática de la Base de Datos

Se utilizará un ORM que permita definir los modelos en código y sincronizarlos con la base de datos automáticamente.

### Características

- Migraciones versionadas con rollback.
- Sincronización automática en ambientes de desarrollo.
- Separación entre entornos (`.env` para dev/staging/prod).
- 📝 **Documentación API**: Generar documentación API con Swagger para facilitar el consumo y testing de endpoints.

### Herramientas compatibles

- **Sequelize ORM**
- **TypeORM**
- **Prisma**
- **Knex.js**

### Ejemplo con Sequelize

```js
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize('postgres://user:pass@localhost:5432/botica');

const Producto = sequelize.define('Producto', {
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  precio: {
    type: DataTypes.DECIMAL,
    allowNull: false
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
});

// Sincroniza el modelo con la base de datos
sequelize.sync({ alter: true })
  .then(() => console.log("Tablas sincronizadas"))
  .catch(console.error);


Para mantener un código limpio, escalable y fácil de mantener, se recomienda organizar el proyecto de frontend móvil en una estructura de carpetas modular dentro de /src. Esta organización facilita la reutilización de componentes, separación de responsabilidades y colaboración entre desarrolladores.

### Estructura de Carpetas Sugerida(Puedes mejorarlo)
/src
  /components     # Componentes reutilizables (botones, tarjetas, inputs, etc.)
  /screens        # Pantallas principales de la app (Home, Login, Carrito, etc.)
  /navigations    # Configuración de navegación (stack, tab, drawer)
  /contexts       # Contextos globales (autenticación, carrito, temas, etc.)
  /services       # Funciones para interactuar con la API (axios, fetch)
  /hooks          # Hooks personalizados para lógica reutilizable
  /utils          # Funciones utilitarias, helpers y formateadores
  /assets         # Imágenes, íconos, fuentes
  /constants      # Colores, rutas, textos constantes
  App.js          # Punto de entrada principal
