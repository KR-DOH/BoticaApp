const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const { sequelize, initDatabase, User, Supplier, Product, Sale, SaleItem, Recipe } = require('./models');

const catalogPath = path.join(__dirname, 'data', 'catalog_100.json');
const catalogData = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

async function seed() {
  try {
    console.log('[Seed] Inicializando base de datos...');
    await initDatabase();
    await sequelize.sync({ force: true });
    console.log('[Seed] Tablas creadas/reseteadas.');

    // 1. Users
    const passwordHash = await bcrypt.hash('123456', 10);
    const users = await User.bulkCreate([
      {
        nombre: 'Rutherford Lincoln Rafaile Orue',
        email: 'admin@botica.com',
        contraseña_hash: passwordHash,
        rol: 'admin',
        telefono: '963341343',
        direccion: 'AV. SANTA ROSA 103 URB. LOS PINOS S.J.L. LIMA',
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
        direccion: 'Calle Los Pinos 230, San Juan de Lurigancho',
      },
      {
        nombre: 'Lucía Fernández',
        email: 'lucia@gmail.com',
        contraseña_hash: passwordHash,
        rol: 'cliente',
        telefono: '976543210',
        direccion: 'Av. Próceres de la Independencia 789, S.J.L.',
      },
    ]);
    console.log(`[Seed] ${users.length} usuarios creados.`);

    // 2. Suppliers
    const supplierNames = [...new Set(catalogData.map((p) => p.laboratorio || 'Laboratorio Asociado'))];
    const suppliersPayload = supplierNames.map((name, idx) => ({
      nombre: name,
      ruc: '20' + String(100000000 + idx * 1234567).slice(0, 9),
      contacto: 'Área Comercial',
      telefono: `(01) ${String(310 + (idx % 600))}-${String(1000 + (idx * 73) % 8999)}`,
      email: `ventas@${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'laboratorio'}.com.pe`,
      direccion: 'Lima, Perú',
    }));
    const suppliers = await Supplier.bulkCreate(suppliersPayload);
    const supplierMap = new Map(suppliers.map((s) => [s.nombre, s.id]));
    console.log(`[Seed] ${suppliers.length} proveedores creados.`);

    // 3. 100 unique products with 100 unique verified local images & selling units
    const productsPayload = catalogData.map((item) => ({
      nombre: item.nombre,
      descripcion: item.descripcion,
      precio: item.precio,
      costo: item.costo,
      stock: item.stock,
      stock_minimo: item.stock_minimo,
      categoria: item.categoria,
      codigo_barra: item.codigo_barra,
      lote: item.lote,
      proveedor_id: supplierMap.get(item.laboratorio) || suppliers[0].id,
      fecha_vencimiento: item.fecha_vencimiento,
      requiere_receta: !!item.requiere_receta,
      imagen_url: item.imagen_url,
      unidades_por_blister: item.unidades_por_blister || null,
      unidades_por_caja: item.unidades_por_caja || null,
      precio_blister: item.precio_blister || null,
      precio_caja: item.precio_caja || null,
      activo: true,
    }));
    const products = await Product.bulkCreate(productsPayload);
    console.log(`[Seed] ${products.length} productos únicos con imágenes locales creados.`);

    // 4. Sample sales covering all 3 SUNAT receipt types: Boleta, Factura, Nota de Venta
    const p0 = products[0];
    const p1 = products[1];
    const p2 = products[products.length - 1]; // Paracetamol 500mg

    // Boleta de Venta Electrónica
    const bSub = parseFloat((parseFloat(p2.precio) * 2).toFixed(2));
    const bIgv = parseFloat((bSub * 0.18).toFixed(2));
    const bTot = parseFloat((bSub + bIgv).toFixed(2));
    const saleBoleta = await Sale.create({
      numero_comprobante: 'B001-00000001',
      tipo_comprobante: 'Boleta',
      usuario_id: users[0].id,
      cliente_nombre: 'Cliente sin identificar',
      cliente_documento: null,
      fecha: new Date(Date.now() - 2 * 24 * 3600 * 1000),
      subtotal: bSub,
      igv: bIgv,
      descuento: 0.00,
      total: bTot,
      monto_recibido: 20.00,
      vuelto: parseFloat((20.00 - bTot).toFixed(2)),
      metodo_pago: 'Efectivo',
      estado: 'Completada',
    });
    await SaleItem.create({
      venta_id: saleBoleta.id,
      producto_id: p2.id,
      cantidad: 2,
      unidad: 'UNIDAD',
      factor: 1,
      precio_original: p2.precio,
      precio_unitario: p2.precio,
      subtotal: bSub,
    });

    // Factura Electrónica
    const fSub = parseFloat((parseFloat(p0.precio) + parseFloat(p1.precio)).toFixed(2));
    const fIgv = parseFloat((fSub * 0.18).toFixed(2));
    const fTot = parseFloat((fSub + fIgv).toFixed(2));
    const saleFactura = await Sale.create({
      numero_comprobante: 'F001-00000001',
      tipo_comprobante: 'Factura',
      usuario_id: users[0].id,
      cliente_nombre: 'CLINICA LOS PINOS S.A.C.',
      cliente_documento: '20548796321',
      fecha: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      subtotal: fSub,
      igv: fIgv,
      descuento: 0.00,
      total: fTot,
      monto_recibido: fTot,
      vuelto: 0.00,
      metodo_pago: 'Transferencia',
      estado: 'Completada',
    });
    await SaleItem.create({
      venta_id: saleFactura.id,
      producto_id: p0.id,
      cantidad: 1,
      unidad: 'UNIDAD',
      factor: 1,
      precio_original: p0.precio,
      precio_unitario: p0.precio,
      subtotal: p0.precio,
    });
    await SaleItem.create({
      venta_id: saleFactura.id,
      producto_id: p1.id,
      cantidad: 1,
      unidad: 'UNIDAD',
      factor: 1,
      precio_original: p1.precio,
      precio_unitario: p1.precio,
      subtotal: p1.precio,
    });

    // Nota de Venta (documento interno)
    const nvSub = parseFloat((parseFloat(p2.precio) * 3).toFixed(2));
    const nvIgv = parseFloat((nvSub * 0.18).toFixed(2));
    const nvTot = parseFloat((nvSub + nvIgv).toFixed(2));
    const saleNota = await Sale.create({
      numero_comprobante: 'NV01-00000001',
      tipo_comprobante: 'Nota de Venta',
      usuario_id: users[0].id,
      cliente_nombre: 'Cliente sin identificar',
      cliente_documento: null,
      fecha: new Date(),
      subtotal: nvSub,
      igv: nvIgv,
      descuento: 0.00,
      total: nvTot,
      monto_recibido: nvTot,
      vuelto: 0.00,
      metodo_pago: 'Efectivo',
      estado: 'Completada',
    });
    await SaleItem.create({
      venta_id: saleNota.id,
      producto_id: p2.id,
      cantidad: 3,
      unidad: 'UNIDAD',
      factor: 1,
      precio_original: p2.precio,
      precio_unitario: p2.precio,
      subtotal: nvSub,
    });
    console.log('[Seed] 3 comprobantes de ejemplo creados (Boleta, Factura y Nota de Venta).');

    // 5. Prescriptions
    const recipes = await Recipe.bulkCreate([
      {
        usuario_id: users[2].id,
        paciente_nombre: 'Carlos Mendoza',
        paciente_documento: '45892147',
        medico: 'Dr. Alejandro Benavides',
        colegiatura_medico: 'CMP 45129',
        diagnostico: 'Faringoamigdalitis aguda bacteriana',
        detalles: '1. Amoxicilina 500mg: Tomar 1 cápsula cada 8h por 7 días.\n2. Paracetamol 500mg: Tomar 1 tableta cada 8h condicional a dolor o fiebre.',
        fecha_emision: '2026-12-20',
        fecha_vencimiento: '2027-01-20',
        estado: 'Atendida',
      },
      {
        usuario_id: users[3].id,
        paciente_nombre: 'Lucía Fernández',
        paciente_documento: '71239845',
        medico: 'Dra. María Elena Ramos',
        colegiatura_medico: 'CMP 38920',
        diagnostico: 'Rinofaringitis alérgica estacional',
        detalles: '1. Antihistamínico oral: Tomar 1 tableta por las noches por 7 días.',
        fecha_emision: '2026-12-28',
        fecha_vencimiento: '2027-01-28',
        estado: 'Pendiente',
      },
    ]);
    console.log(`[Seed] ${recipes.length} recetas médicas registradas.`);
    console.log('[Seed] ¡Carga de datos completada exitosamente!');
  } catch (error) {
    console.error('[Seed] Error al sembrar datos:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seed();
