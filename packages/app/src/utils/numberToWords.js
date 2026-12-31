/**
 * Convierte un monto numérico a letras en formato SUNAT Perú.
 * Ejemplo: 11.50 -> "ONCE CON 50/100 SOLES"
 */
const UNITS = ['', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
const TEENS = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
const TENS = ['', '', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const HUNDREDS = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

function underThousand(n) {
  if (n === 0) return '';
  if (n === 100) return 'CIEN';
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let words = HUNDREDS[h] ? HUNDREDS[h] + ' ' : '';

  if (rest === 0) return words.trim();
  if (rest < 10) return (words + UNITS[rest]).trim();
  if (rest < 20) return (words + TEENS[rest - 10]).trim();
  if (rest < 30) return (words + (rest === 20 ? 'VEINTE' : 'VEINTI' + UNITS[rest - 20])).trim();

  const t = Math.floor(rest / 10);
  const u = rest % 10;
  return (words + TENS[t] + (u > 0 ? ' Y ' + UNITS[u] : '')).trim();
}

export function numberToWordsPEN(amount) {
  const num = Number.isFinite(Number(amount)) ? Math.max(0, Number(amount)) : 0;
  const intPart = Math.floor(num);
  const cents = String(Math.round((num - intPart) * 100)).padStart(2, '0');

  if (intPart === 0) {
    return `CERO CON ${cents}/100 SOLES`;
  }

  let result = '';
  const millions = Math.floor(intPart / 1000000);
  const thousands = Math.floor((intPart % 1000000) / 1000);
  const remainder = intPart % 1000;

  if (millions > 0) {
    result += millions === 1 ? 'UN MILLÓN ' : `${underThousand(millions)} MILLONES `;
  }
  if (thousands > 0) {
    result += thousands === 1 ? 'MIL ' : `${underThousand(thousands)} MIL `;
  }
  if (remainder > 0) {
    result += underThousand(remainder);
  }

  return `${result.trim()} CON ${cents}/100 SOLES`;
}

export const COMPANY_INFO = {
  nombre_comercial: 'BOTICAS SAN JUAN',
  lema: 'Venta de Productos Farmacéuticos y de Tocador de Calidad y Garantía',
  razon_social: 'RAFAILE ORUE RUTHERFORD LINCOLN',
  ruc: '10075148297',
  direccion: 'AV. SANTA ROSA 103 URB. LOS PINOS S.J.L. LIMA',
  telefono: '963341343',
  correo: 'boticassanjuan16@gmail.com',
  web_sunat: 'www.sunat.gob.pe',
  cajero_default: 'Rutherford Lincoln Rafaile Orue',
};
