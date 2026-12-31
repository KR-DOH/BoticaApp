const request = require('supertest');
const { app } = require('../server');
const { sequelize } = require('../models');

let authToken = '';
let createdProductId = null;
let createdSupplierId = null;

beforeAll(async () => {
  await sequelize.sync();
});

afterAll(async () => {
  await sequelize.close();
});

describe('Botica San Juan - API Test Suite', () => {
  // 1. Health check
  test('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });

  // 2. Authentication
  describe('Auth Endpoints', () => {
    test('POST /api/auth/login with valid admin credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@botica.com',
          password: '123456',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.rol).toBe('admin');
      authToken = res.body.token;
    });

    test('POST /api/auth/login with invalid password fails', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@botica.com',
          password: 'wrongpassword',
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('GET /api/auth/me returns authenticated user', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe('admin@botica.com');
    });
  });

  // 3. Products
  describe('Products Endpoints', () => {
    test('GET /api/products returns products list', async () => {
      const res = await request(app).get('/api/products');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.products)).toBe(true);
    });

    test('GET /api/products/categories returns list of categories', async () => {
      const res = await request(app).get('/api/products/categories');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.categories).toContain('Analgésicos');
    });

    test('POST /api/products creates a new product with auth', async () => {
      const uniqueCode = 'CB-' + Date.now();
      const newProd = {
        nombre: 'Omeprazol 20mg - Test ' + Date.now(),
        descripcion: 'Protector gástrico para reflujo y gastritis.',
        precio: 15.00,
        costo: 8.50,
        stock: 50,
        stock_minimo: 10,
        categoria: 'Gastroenterología',
        codigo_barra: uniqueCode,
      };

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newProd);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.product.id).toBeDefined();
      createdProductId = res.body.product.id;
    });

    test('PUT /api/products/:id updates a product', async () => {
      const res = await request(app)
        .put(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ precio: 16.50 });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(parseFloat(res.body.product.precio)).toBe(16.50);
    });

    test('GET /api/products/alerts/low-stock returns stock alerts', async () => {
      const res = await request(app).get('/api/products/alerts/low-stock');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.products)).toBe(true);
    });
  });

  // 4. Suppliers
  describe('Suppliers Endpoints', () => {
    test('GET /api/suppliers returns list', async () => {
      const res = await request(app)
        .get('/api/suppliers')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.suppliers)).toBe(true);
    });

    test('POST /api/suppliers creates a supplier', async () => {
      const uniqueRuc = 'RUC' + String(Date.now()).slice(-10);
      const res = await request(app)
        .post('/api/suppliers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          nombre: 'Laboratorios Test ' + Date.now(),
          ruc: uniqueRuc,
          telefono: '998877665',
          email: `contacto_${Date.now()}@lfu.com`,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      createdSupplierId = res.body.supplier.id;
    });
  });

  // 5. Sales / POS
  describe('Sales / POS Endpoints', () => {
    test('POST /api/sales creates sale and deducts stock', async () => {
      // First get a product with stock
      const prodRes = await request(app).get(`/api/products/${createdProductId}`);
      const initialStock = prodRes.body.product.stock;

      const saleData = {
        cliente_nombre: 'Test POS Customer',
        metodo_pago: 'Efectivo',
        items: [
          {
            producto_id: createdProductId,
            cantidad: 2,
          },
        ],
      };

      const res = await request(app)
        .post('/api/sales')
        .send(saleData);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.sale.numero_comprobante).toBeDefined();
      expect(res.body.sale.detalles.length).toBe(1);

      // Verify stock was reduced by 2
      const updatedProdRes = await request(app).get(`/api/products/${createdProductId}`);
      expect(updatedProdRes.body.product.stock).toBe(initialStock - 2);
    });

    test('GET /api/sales/summary returns financial stats', async () => {
      const res = await request(app).get('/api/sales/summary');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.totalSalesCount).toBeGreaterThanOrEqual(1);
    });
  });

  // 6. Recipes
  describe('Recipes Endpoints', () => {
    test('GET /api/recipes returns list', async () => {
      const res = await request(app).get('/api/recipes');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.recipes)).toBe(true);
    });

    test('POST /api/recipes creates a prescription', async () => {
      const res = await request(app)
        .post('/api/recipes')
        .send({
          paciente_nombre: 'Juan Valdés',
          medico: 'Dr. Santos',
          detalles: 'Amoxicilina 500mg c/8h por 7 días',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.recipe.estado).toBe('Pendiente');
    });
  });

  // 7. Reports & Exports
  describe('Reports Endpoints', () => {
    test('GET /api/reports/analytics returns aggregated dashboard metrics', async () => {
      const res = await request(app).get('/api/reports/analytics');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalRevenue).toBeDefined();
      expect(res.body.data.monthlyData.labels.length).toBe(12);
    });

    test('GET /api/reports/export/csv returns CSV file', async () => {
      const res = await request(app).get('/api/reports/export/csv');
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toContain('text/csv');
    });

    test('GET /api/reports/export/excel returns XLSX file', async () => {
      const res = await request(app).get('/api/reports/export/excel');
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toContain('spreadsheetml');
    });

    test('GET /api/reports/export/pdf returns PDF file', async () => {
      const res = await request(app).get('/api/reports/export/pdf');
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toContain('application/pdf');
    });
  });
});
