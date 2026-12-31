const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Ensure .env is loaded
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { sequelize, initDatabase } = require('./models');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // For Swagger UI
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow web app (:19006) to load product images (:3000)
}));
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || !allowedOrigins || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origen no permitido por CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Setup
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Botica San Juan - API de Gestión Farmacéutica',
      version: '2.0.0',
      description: 'API RESTful profesional para la gestión de productos, inventario, punto de venta (POS), recetas médicas, proveedores y reportes con exportación a PDF, Excel y CSV.',
      contact: {
        name: 'Soporte Boticas San Juan',
        email: 'soporte@boticassanjuangp.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Servidor Local de Desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [path.join(__dirname, './routes/*.js')],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Serve static product images (real local webp assets)
app.use('/uploads/productos', express.static(path.join(__dirname, 'public/productos')));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date(),
    service: 'Botica San Juan API',
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/suppliers', require('./routes/suppliers'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/recipes', require('./routes/recipes'));
app.use('/api/users', require('./routes/users'));
app.use('/api/reports', require('./routes/reports'));

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Start Server helper
const startServer = async () => {
  try {
    await initDatabase();
    await sequelize.sync({ alter: true });
    console.log('[Server] Base de datos PostgreSQL sincronizada exitosamente.');

    const server = app.listen(PORT, () => {
      console.log(`[Server] Servidor iniciado en http://localhost:${PORT}`);
      console.log(`[Server] Documentación interactiva Swagger: http://localhost:${PORT}/api-docs`);
    });

    return { app, server };
  } catch (error) {
    console.error('[Server] Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_jwt_secret') {
    console.warn('[Server] ADVERTENCIA: Configura un JWT_SECRET seguro en packages/api/.env');
  }
  startServer();
}

module.exports = { app, startServer };