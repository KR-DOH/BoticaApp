import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  Platform,
} from 'react-native';
import { Button, IconButton } from 'react-native-paper';
import Svg, { Rect } from 'react-native-svg';
import { COLORS } from '../constants';
import { COMPANY_INFO, numberToWordsPEN } from '../utils/numberToWords';

const RECEIPT_HEADERS = {
  'Boleta': 'BOLETA DE VENTA ELECTRÓNICA',
  'Factura': 'FACTURA ELECTRÓNICA',
  'Nota de Venta': 'NOTA DE VENTA',
};

function inferReceiptType(sale) {
  if (sale?.tipo_comprobante) return sale.tipo_comprobante;
  const num = String(sale?.numero_comprobante || '');
  if (num.startsWith('F')) return 'Factura';
  if (num.startsWith('NV')) return 'Nota de Venta';
  return 'Boleta';
}

/**
 * Deterministic thermal-style QR visual representing the SUNAT hash payload.
 */
function SunatQrMatrix({ value }) {
  const size = 21;
  const cell = 4;
  const cells = useMemo(() => {
    const grid = [];
    const str = String(value || 'BOTICAS-SAN-JUAN');
    let seed = 0;
    for (let i = 0; i < str.length; i++) {
      seed = (seed * 31 + str.charCodeAt(i)) >>> 0;
    }

    const inFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (border || center) grid.push([r0 + r, c0 + c]);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (inFinder(r, c)) continue;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        if ((seed >>> 24) % 2 === 0) grid.push([r, c]);
      }
    }
    return grid;
  }, [value]);

  const dim = size * cell;
  return (
    <View style={styles.qrWrap}>
      <Svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
        <Rect x={0} y={0} width={dim} height={dim} fill="#FFFFFF" />
        {cells.map(([r, c], idx) => (
          <Rect key={idx} x={c * cell} y={r * cell} width={cell} height={cell} fill="#111827" />
        ))}
      </Svg>
    </View>
  );
}

export default function ReceiptModal({ visible, onClose, sale }) {
  if (!sale) return null;

  const receiptType = inferReceiptType(sale);
  const isInternalNote = receiptType === 'Nota de Venta';
  const titleText = RECEIPT_HEADERS[receiptType] || RECEIPT_HEADERS.Boleta;
  const totalAmount = parseFloat(sale.total || 0);
  const subtotalAmount = parseFloat(sale.subtotal || 0);
  const igvAmount = parseFloat(sale.igv || 0);
  const discountAmount = parseFloat(sale.descuento || 0);
  const receivedAmount = sale.monto_recibido !== null && sale.monto_recibido !== undefined
    ? parseFloat(sale.monto_recibido)
    : totalAmount;
  const changeAmount = sale.vuelto !== null && sale.vuelto !== undefined
    ? parseFloat(sale.vuelto)
    : Math.max(0, receivedAmount - totalAmount);
  const totalUnits = (sale.detalles || []).reduce((acc, it) => acc + (parseInt(it.cantidad, 10) || 0), 0);
  const cashierName = sale.vendedor?.nombre || COMPANY_INFO.cajero_default;
  const qrPayload = `${COMPANY_INFO.ruc}|${receiptType}|${sale.numero_comprobante || ''}|${igvAmount.toFixed(2)}|${totalAmount.toFixed(2)}|${sale.cliente_documento || '-'}`;

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.ticketCard}>
          <IconButton
            icon="close"
            size={20}
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityLabel="Cerrar comprobante"
          />

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollArea}>
            {/* Encabezado oficial del negocio */}
            <View style={styles.header}>
              <Text style={styles.brandTitle}>{COMPANY_INFO.nombre_comercial}</Text>
              <Text style={styles.brandTagline}>{COMPANY_INFO.lema}</Text>
              <Text style={styles.brandOwner}>{COMPANY_INFO.razon_social}</Text>
              <Text style={styles.brandMeta}>{COMPANY_INFO.direccion}</Text>
              <Text style={styles.brandMeta}>
                Telefono: {COMPANY_INFO.telefono}  Correo: {COMPANY_INFO.correo}
              </Text>
              <Text style={styles.brandRuc}>R.U.C.: {COMPANY_INFO.ruc}</Text>
            </View>

            <View style={styles.dashedLine} />

            {/* Tipo y número de comprobante */}
            <View style={styles.receiptTypeBox}>
              <Text style={styles.receiptType}>{titleText}</Text>
              <Text style={styles.receiptNumber}>
                {sale.numero_comprobante || `B001-${String(sale.id || 1).padStart(8, '0')}`}
              </Text>
            </View>

            <View style={styles.dashedLine} />

            {/* Metadatos de venta */}
            <View style={styles.metaBlock}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Fecha:</Text>
                <Text style={styles.metaVal}>
                  {new Date(sale.fecha || Date.now()).toLocaleString('es-PE', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Pago:</Text>
                <Text style={styles.metaVal}>{sale.metodo_pago || 'Efectivo'}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Cliente:</Text>
                <Text style={styles.metaVal} numberOfLines={2}>
                  {sale.cliente_nombre || 'Cliente sin identificar'}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>
                  {receiptType === 'Factura' ? 'RUC:' : sale.cliente_documento ? 'DNI/RUC:' : 'SIN DOCUMENTO:'}
                </Text>
                <Text style={styles.metaVal}>{sale.cliente_documento || '-'}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Cajero:</Text>
                <Text style={styles.metaVal}>{cashierName}</Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Detalle de productos */}
            <View style={styles.itemsBlock}>
              {(sale.detalles || []).map((item, idx) => {
                const code = item.producto?.codigo_barra || String(item.producto_id);
                const name = item.producto?.nombre || `Producto #${item.producto_id}`;
                const unitLabel = item.unidad || 'UNIDAD';
                const unitPrice = parseFloat(item.precio_unitario || 0);
                const origPrice = item.precio_original !== null && item.precio_original !== undefined
                  ? parseFloat(item.precio_original)
                  : null;
                const isSpecialPrice = origPrice !== null && unitPrice < origPrice;
                return (
                  <View key={idx} style={styles.itemBlock}>
                    <Text style={styles.itemName}>
                      {code} {name} ({unitLabel})
                    </Text>
                    <View style={styles.itemQtyRow}>
                      <Text style={styles.itemQty}>
                        {item.cantidad} x {unitPrice.toFixed(2)}
                        {isSpecialPrice ? ' · Precio especial' : ''}
                      </Text>
                      <Text style={styles.itemSubtotal}>
                        {parseFloat(item.subtotal || 0).toFixed(2)}
                      </Text>
                    </View>
                  </View>
                );
              })}
              <View style={styles.itemsCountRow}>
                <Text style={styles.metaLabel}>Items:</Text>
                <Text style={styles.metaVal}>{totalUnits}</Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Totales SUNAT */}
            <View style={styles.totalsContainer}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>OP. GRAVADA</Text>
                <Text style={styles.totalVal}>S/ {subtotalAmount.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>IGV (18%)</Text>
                <Text style={styles.totalVal}>S/ {igvAmount.toFixed(2)}</Text>
              </View>
              {discountAmount > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>DESCUENTO</Text>
                  <Text style={[styles.totalVal, { color: COLORS.error }]}>
                    - S/ {discountAmount.toFixed(2)}
                  </Text>
                </View>
              )}
              <View style={[styles.totalRow, styles.grandTotalRow]}>
                <Text style={styles.grandTotalLabel}>TOTAL</Text>
                <Text style={styles.grandTotalVal}>S/ {totalAmount.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Recibido</Text>
                <Text style={styles.totalVal}>S/ {receivedAmount.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Vuelto</Text>
                <Text style={styles.totalVal}>S/ {changeAmount.toFixed(2)}</Text>
              </View>
              <Text style={styles.amountInWords}>
                SON: {numberToWordsPEN(totalAmount)}
              </Text>
            </View>

            {/* Pie SUNAT o Nota interna */}
            <View style={styles.ticketFooter}>
              {!isInternalNote && <SunatQrMatrix value={qrPayload} />}
              {isInternalNote ? (
                <Text style={styles.footerLegal}>
                  Documento interno. No es comprobante de pago.
                </Text>
              ) : (
                <>
                  <Text style={styles.footerLegal}>
                    Representación impresa de la {titleText}.
                  </Text>
                  <Text style={styles.footerLegal}>
                    Consulte su comprobante en {COMPANY_INFO.web_sunat}
                  </Text>
                </>
              )}
              <Text style={styles.footerThanks}>¡Gracias por su preferencia!</Text>
            </View>
          </ScrollView>

          <Button
            mode="contained"
            onPress={onClose}
            buttonColor={COLORS.primary}
            style={styles.closeModalBtn}
          >
            Aceptar y Cerrar
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  ticketCard: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '94%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  scrollArea: {
    flexGrow: 0,
  },
  closeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: 0.6,
  },
  brandTagline: {
    fontSize: 10,
    color: '#374151',
    textAlign: 'center',
    marginTop: 2,
  },
  brandOwner: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginTop: 4,
  },
  brandMeta: {
    fontSize: 10,
    color: '#374151',
    textAlign: 'center',
    marginTop: 2,
  },
  brandRuc: {
    fontSize: 11,
    fontWeight: '800',
    color: '#111827',
    marginTop: 3,
    fontFamily: mono,
  },
  dashedLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#94A3B8',
    borderStyle: 'dashed',
    marginVertical: 8,
  },
  receiptTypeBox: {
    alignItems: 'center',
    paddingVertical: 2,
  },
  receiptType: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.4,
  },
  receiptNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    fontFamily: mono,
    marginTop: 2,
  },
  metaBlock: {
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  metaLabel: {
    fontSize: 11,
    fontFamily: mono,
    color: '#374151',
  },
  metaVal: {
    fontSize: 11,
    fontFamily: mono,
    color: '#111827',
    flexShrink: 1,
    textAlign: 'right',
  },
  itemsBlock: {
    gap: 6,
  },
  itemBlock: {
    gap: 2,
  },
  itemName: {
    fontSize: 10.5,
    fontFamily: mono,
    color: '#111827',
  },
  itemQtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemQty: {
    fontSize: 11,
    fontFamily: mono,
    color: '#374151',
  },
  itemSubtotal: {
    fontSize: 11,
    fontFamily: mono,
    fontWeight: '700',
    color: '#111827',
  },
  itemsCountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  totalsContainer: {
    gap: 3,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 11,
    fontFamily: mono,
    color: '#374151',
  },
  totalVal: {
    fontSize: 11,
    fontFamily: mono,
    fontWeight: '700',
    color: '#111827',
  },
  grandTotalRow: {
    marginTop: 2,
    paddingTop: 3,
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
  },
  grandTotalLabel: {
    fontSize: 13,
    fontFamily: mono,
    fontWeight: '900',
    color: '#111827',
  },
  grandTotalVal: {
    fontSize: 13,
    fontFamily: mono,
    fontWeight: '900',
    color: '#111827',
  },
  amountInWords: {
    fontSize: 10,
    fontFamily: mono,
    color: '#111827',
    marginTop: 6,
  },
  ticketFooter: {
    alignItems: 'center',
    marginTop: 10,
    paddingBottom: 4,
    gap: 3,
  },
  qrWrap: {
    padding: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 6,
  },
  footerLegal: {
    fontSize: 10,
    color: '#374151',
    textAlign: 'center',
  },
  footerThanks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
  },
  closeModalBtn: {
    borderRadius: 10,
    marginTop: 10,
  },
});
