const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const { sequelize, initDatabase, User, Supplier, Product, Sale, SaleItem, Recipe } = require('./models');

async function seed() {
  try {
    console.log('[Seed] Inicializando base de datos...');
    await initDatabase();
    await sequelize.sync({ force: true }); // Clean sync for seed
    console.log('[Seed] Tablas creadas/reseteadas.');

    // 1. Users
    const passwordHash = await bcrypt.hash('123456', 10);
    const users = await User.bulkCreate([
      {
        nombre: 'Administrador Principal',
        email: 'admin@botica.com',
        contraseña_hash: passwordHash,
        rol: 'admin',
        telefono: '987654321',
        direccion: 'Av. Las Palmeras 104, Lima',
      },
      {
        nombre: 'Dra. Carmen Salazar',
        email: 'farmaceutico@botica.com',
        contraseña_hash: passwordHash,
        rol: 'farmaceutico',
        telefono: '987112233',
        direccion: 'Jr. Unión 450, Lima',
      },
      {
        nombre: 'Carlos Mendoza',
        email: 'cliente@botica.com',
        contraseña_hash: passwordHash,
        rol: 'cliente',
        telefono: '998877665',
        direccion: 'Calle Los Pinos 230, San Isidro',
      },
      {
        nombre: 'Lucía Fernández',
        email: 'lucia@gmail.com',
        contraseña_hash: passwordHash,
        rol: 'cliente',
        telefono: '976543210',
        direccion: 'Av. Primavera 789, Surco',
      },
    ]);
    console.log(`[Seed] ${users.length} usuarios creados.`);

    // 2. Suppliers
    const suppliers = await Supplier.bulkCreate([
      {
        nombre: 'Laboratorios Bagó del Perú',
        ruc: '20100085612',
        contacto: 'Lic. Roberto Morales',
        telefono: '(01) 618-2000',
        email: 'contacto@bago.com.pe',
        direccion: 'Av. Jorge Chávez 154, Miraflores',
      },
      {
        nombre: 'Bayer S.A.',
        ruc: '20100128443',
        contacto: 'Ing. Elena Vásquez',
        telefono: '(01) 211-3800',
        email: 'ventas@bayer.com.pe',
        direccion: 'Av. Paseo de la República 3074, San Isidro',
      },
      {
        nombre: 'Medifarma S.A.',
        ruc: '20100018699',
        contacto: 'Dr. Fernando Quiroz',
        telefono: '(01) 330-4000',
        email: 'pedidos@medifarma.com.pe',
        direccion: 'Jr. Ecuador 787, Lima',
      },
      {
        nombre: 'Genfar Perú S.A.C.',
        ruc: '20504938211',
        contacto: 'Dra. Silvia Romero',
        telefono: '(01) 411-8900',
        email: 'institucional@genfar.com',
        direccion: 'Av. Faustino Sánchez Carrión 465, Magdalena',
      },
    ]);
    console.log(`[Seed] ${suppliers.length} proveedores creados.`);

    // 3. Products
    const products = await Product.bulkCreate([
      // Analgésicos
      {
        nombre: 'Paracetamol 500mg (Caja x 20 tab)',
        descripcion: 'Analgésico y antipirético eficaz contra dolores leves a moderados y fiebre.',
        precio: 4.50,
        costo: 2.20,
        stock: 150,
        stock_minimo: 20,
        categoria: 'Analgésicos',
        codigo_barra: '7750123001',
        lote: 'L-2024A',
        proveedor_id: suppliers[2].id,
        fecha_vencimiento: '2027-12-31',
        requiere_receta: false,
        imagen_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300',
      },
      {
        nombre: 'Ibuprofeno 400mg (Caja x 10 tab)',
        descripcion: 'Antiinflamatorio no esteroideo para dolores musculares, articulares y fiebre.',
        precio: 6.80,
        costo: 3.50,
        stock: 80,
        stock_minimo: 15,
        categoria: 'Analgésicos',
        codigo_barra: '7750123002',
        lote: 'L-2024B',
        proveedor_id: suppliers[0].id,
        fecha_vencimiento: '2026-11-30',
        requiere_receta: false,
      },
      {
        nombre: 'Naproxeno Sódico 550mg',
        descripcion: 'Alivio prolongado de dolores intensos y contracturas musculares.',
        precio: 12.00,
        costo: 6.50,
        stock: 45,
        stock_minimo: 10,
        categoria: 'Analgésicos',
        codigo_barra: '7750123003',
        lote: 'L-2024C',
        proveedor_id: suppliers[1].id,
        fecha_vencimiento: '2027-05-15',
        requiere_receta: false,
      },
      // Antibióticos
      {
        nombre: 'Amoxicilina 500mg (Caja x 12 cap)',
        descripcion: 'Antibiótico de amplio espectro para infecciones respiratorias y bacterianas.',
        precio: 14.50,
        costo: 8.00,
        stock: 35,
        stock_minimo: 10,
        categoria: 'Antibióticos',
        codigo_barra: '7750123004',
        lote: 'L-2024D',
        proveedor_id: suppliers[3].id,
        fecha_vencimiento: '2026-09-20',
        requiere_receta: true,
      },
      {
        nombre: 'Azitromicina 500mg (Caja x 3 tab)',
        descripcion: 'Antibiótico macrólido para infecciones del tracto respiratorio.',
        precio: 18.00,
        costo: 10.00,
        stock: 25,
        stock_minimo: 10,
        categoria: 'Antibióticos',
        codigo_barra: '7750123005',
        lote: 'L-2024E',
        proveedor_id: suppliers[0].id,
        fecha_vencimiento: '2027-03-10',
        requiere_receta: true,
      },
      // Antihistamínicos
      {
        nombre: 'Cetirizina 10mg (Caja x 10 tab)',
        descripcion: 'Antihistamínico para alivio de rinitis alérgica, estornudos y urticaria.',
        precio: 8.00,
        costo: 4.20,
        stock: 65,
        stock_minimo: 15,
        categoria: 'Antihistamínicos',
        codigo_barra: '7750123006',
        lote: 'L-2024F',
        proveedor_id: suppliers[3].id,
        fecha_vencimiento: '2027-08-30',
        requiere_receta: false,
      },
      // Vitaminas
      {
        nombre: 'Vitamina C + Zinc 1000mg (Efervescente x 10)',
        descripcion: 'Refuerzo del sistema inmunitario y antioxidante de alta biodisponibilidad.',
        precio: 22.50,
        costo: 13.00,
        stock: 90,
        stock_minimo: 20,
        categoria: 'Vitaminas',
        codigo_barra: '7750123007',
        lote: 'L-2024G',
        proveedor_id: suppliers[1].id,
        fecha_vencimiento: '2028-01-15',
        requiere_receta: false,
      },
      {
        nombre: 'Complejo B Forte (Frasco x 60 tab)',
        descripcion: 'Vitaminas B1, B6, B12 para el sistema nervioso, fatiga y energía diaria.',
        precio: 35.00,
        costo: 20.00,
        stock: 40,
        stock_minimo: 10,
        categoria: 'Vitaminas',
        codigo_barra: '7750123008',
        lote: 'L-2024H',
        proveedor_id: suppliers[2].id,
        fecha_vencimiento: '2027-10-31',
        requiere_receta: false,
      },
      // Cuidado Personal & Insumos
      {
        nombre: 'Alcohol en Gel 70% con Aloe (500ml)',
        descripcion: 'Desinfectante antiséptico de manos con humectante.',
        precio: 9.50,
        costo: 5.00,
        stock: 120,
        stock_minimo: 25,
        categoria: 'Cuidado Personal',
        codigo_barra: '7750123009',
        lote: 'L-2024I',
        proveedor_id: suppliers[2].id,
        fecha_vencimiento: '2027-06-30',
        requiere_receta: false,
      },
      {
        nombre: 'Termómetro Digital Infrarrojo',
        descripcion: 'Medición rápida y sin contacto de temperatura corporal en 1 segundo.',
        precio: 48.00,
        costo: 28.00,
        stock: 6, // Low stock on purpose
        stock_minimo: 10,
        categoria: 'Insumos Médicos',
        codigo_barra: '7750123010',
        lote: 'L-2024J',
        proveedor_id: suppliers[0].id,
        fecha_vencimiento: '2030-12-31',
        requiere_receta: false,
      },
      {
        nombre: 'Tensiómetro Digital de Brazo Automático',
        descripcion: 'Monitoreo preciso de presión arterial con memoria para 2 usuarios.',
        precio: 125.00,
        costo: 80.00,
        stock: 4, // Low stock on purpose
        stock_minimo: 8,
        categoria: 'Insumos Médicos',
        codigo_barra: '7750123011',
        lote: 'L-2024K',
        proveedor_id: suppliers[1].id,
        fecha_vencimiento: '2030-12-31',
        requiere_receta: false,
      },
    ]);
    console.log(`[Seed] ${products.length} productos creados.`);

    // 4. Sales & SaleItems
    const sale1 = await Sale.create({
      numero_comprobante: 'B001-00000001',
      usuario_id: users[1].id,
      cliente_nombre: 'Carlos Mendoza',
      cliente_documento: '45892147',
      fecha: new Date(Date.now() - 3 * 24 * 3600 * 1000), // 3 days ago
      subtotal: 27.00,
      igv: 4.86,
      descuento: 0.00,
      total: 31.86,
      metodo_pago: 'Tarjeta',
      estado: 'Completada',
      notas: 'Compra de medicamentos básicos',
    });

    await SaleItem.create({
      venta_id: sale1.id,
      producto_id: products[0].id,
      cantidad: 2,
      precio_unitario: 4.50,
      subtotal: 9.00,
    });
    await SaleItem.create({
      venta_id: sale1.id,
      producto_id: products[4].id, // Azitromicina
      cantidad: 1,
      precio_unitario: 18.00,
      subtotal: 18.00,
    });

    const sale2 = await Sale.create({
      numero_comprobante: 'B001-00000002',
      usuario_id: users[1].id,
      cliente_nombre: 'Lucía Fernández',
      cliente_documento: '71239845',
      fecha: new Date(Date.now() - 1 * 24 * 3600 * 1000), // yesterday
      subtotal: 57.50,
      igv: 10.35,
      descuento: 0.00,
      total: 67.85,
      metodo_pago: 'Yape',
      estado: 'Completada',
      notas: 'Entrega por delivery',
    });

    await SaleItem.create({
      venta_id: sale2.id,
      producto_id: products[6].id, // Vitamina C
      cantidad: 1,
      precio_unitario: 22.50,
      subtotal: 22.50,
    });
    await SaleItem.create({
      venta_id: sale2.id,
      producto_id: products[7].id, // Complejo B
      cantidad: 1,
      precio_unitario: 35.00,
      subtotal: 35.00,
    });

    const sale3 = await Sale.create({
      numero_comprobante: 'B001-00000003',
      usuario_id: users[1].id,
      cliente_nombre: 'Público General',
      fecha: new Date(),
      subtotal: 16.30,
      igv: 2.93,
      descuento: 0.00,
      total: 19.23,
      metodo_pago: 'Efectivo',
      estado: 'Completada',
    });

    await SaleItem.create({
      venta_id: sale3.id,
      producto_id: products[1].id, // Ibuprofeno
      cantidad: 1,
      precio_unitario: 6.80,
      subtotal: 6.80,
    });
    await SaleItem.create({
      venta_id: sale3.id,
      producto_id: products[8].id, // Alcohol gel
      cantidad: 1,
      precio_unitario: 9.50,
      subtotal: 9.50,
    });
    console.log('[Seed] 3 ventas con detalles registradas.');

    // 5. Prescriptions (Recetas)
    const recipes = await Recipe.bulkCreate([
      {
        usuario_id: users[2].id,
        paciente_nombre: 'Carlos Mendoza',
        paciente_documento: '45892147',
        medico: 'Dr. Alejandro Benavides',
        colegiatura_medico: 'CMP 45129',
        diagnostico: 'Faringoamigdalitis aguda bacteriana',
        detalles: '1. Azitromicina 500mg: Tomar 1 tableta cada 24h por 3 días.\n2. Paracetamol 500mg: Tomar 1 tableta cada 8h condicional a dolor o fiebre.',
        fecha_emision: '2025-08-20',
        fecha_vencimiento: '2025-09-20',
        estado: 'Atendida',
      },
      {
        usuario_id: users[3].id,
        paciente_nombre: 'Lucía Fernández',
        paciente_documento: '71239845',
        medico: 'Dra. María Elena Ramos',
        colegiatura_medico: 'CMP 38920',
        diagnostico: 'Rinofaringitis alérgica estacional',
        detalles: '1. Cetirizina 10mg: Tomar 1 tableta por las noches por 7 días.\n2. Vitamina C 1000mg: Tomar 1 tableta efervescente al día por 15 días.',
        fecha_emision: '2025-08-26',
        fecha_vencimiento: '2025-09-26',
        estado: 'Pendiente',
      },
      {
        usuario_id: null,
        paciente_nombre: 'Roberto Gómez',
        paciente_documento: '10982341',
        medico: 'Dr. Walter Chávez',
        colegiatura_medico: 'CMP 51200',
        diagnostico: 'Lumbalgia mecánica aguda',
        detalles: '1. Naproxeno Sódico 550mg: Tomar 1 tableta cada 12h con alimentos por 5 días.',
        fecha_emision: '2025-08-27',
        fecha_vencimiento: '2025-09-27',
        estado: 'Pendiente',
      },
    ]);
    console.log(`[Seed] ${recipes.length} recetas médicas registradas.`);

    console.log('[Seed] ¡Carga de datos completada exitosamente!');
  } catch (error) {
    console.error('[Seed] Error al sembrar datos:', error);
  } finally {
    await sequelize.close();
  }
}

seed();