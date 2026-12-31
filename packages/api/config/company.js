/**
 * Datos fiscales oficiales del emisor (SUNAT) para Boticas San Juan.
 * Fuente única para tickets, boletas, facturas y notas de venta.
 */
const COMPANY_INFO = {
  nombre_comercial: 'BOTICAS SAN JUAN',
  lema: 'Venta de Productos Farmacéuticos y de Tocador de Calidad y Garantía',
  razon_social: 'RAFAILE ORUE RUTHERFORD LINCOLN',
  ruc: '10075148297',
  direccion: 'AV. SANTA ROSA 103 URB. LOS PINOS S.J.L. LIMA',
  telefono: '963341343',
  correo: 'boticassanjuan16@gmail.com',
  igv_rate: 0.18,
  moneda: 'SOLES',
  web_sunat: 'www.sunat.gob.pe',
  cajero_default: 'Rutherford Lincoln Rafaile Orue',
};

const RECEIPT_SERIES = {
  'Boleta': 'B001',
  'Factura': 'F001',
  'Nota de Venta': 'NV01',
};

const RECEIPT_TITLES = {
  'Boleta': 'BOLETA DE VENTA ELECTRÓNICA',
  'Factura': 'FACTURA ELECTRÓNICA',
  'Nota de Venta': 'NOTA DE VENTA',
};

module.exports = {
  COMPANY_INFO,
  RECEIPT_SERIES,
  RECEIPT_TITLES,
};
