import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Button, IconButton, Divider } from 'react-native-paper';
import { COLORS } from '../constants';

export default function ReceiptModal({ visible, onClose, sale }) {
  if (!sale) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.ticketCard}>
          {/* Header Ticket */}
          <View style={styles.header}>
            <View style={styles.brandContainer}>
              <Text style={styles.brandTitle}>BOTICAS SAN JUAN</Text>
              <Text style={styles.brandSubtitle}>RUC: 20601234567</Text>
              <Text style={styles.brandAddress}>Av. Principal 123, Lima - Perú</Text>
              <Text style={styles.brandPhone}>Tel: (01) 123-4567</Text>
            </View>
            <IconButton icon="close" size={22} onPress={onClose} style={styles.closeBtn} />
          </View>

          <Divider style={styles.dividerDashed} />

          {/* Receipt Info */}
          <View style={styles.receiptMeta}>
            <Text style={styles.receiptType}>BOLETA DE VENTA ELECTRÓNICA</Text>
            <Text style={styles.receiptNumber}>{sale.numero_comprobante || `B001-${sale.id}`}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Fecha:</Text>
              <Text style={styles.metaVal}>{new Date(sale.fecha).toLocaleString('es-PE')}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Cliente:</Text>
              <Text style={styles.metaVal}>{sale.cliente_nombre}</Text>
            </View>
            {sale.cliente_documento ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>DNI/RUC:</Text>
                <Text style={styles.metaVal}>{sale.cliente_documento}</Text>
              </View>
            ) : null}
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Pago:</Text>
              <Text style={styles.metaVal}>{sale.metodo_pago}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.colHeader, { flex: 2 }]}>DESCRIPCIÓN</Text>
            <Text style={[styles.colHeader, { flex: 1, textAlign: 'center' }]}>CANT</Text>
            <Text style={[styles.colHeader, { flex: 1, textAlign: 'right' }]}>P.U.</Text>
            <Text style={[styles.colHeader, { flex: 1, textAlign: 'right' }]}>TOTAL</Text>
          </View>

          {/* Items List */}
          <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
            {sale.detalles && sale.detalles.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <Text style={[styles.itemName, { flex: 2 }]} numberOfLines={2}>
                  {item.producto ? item.producto.nombre : `Producto #${item.producto_id}`}
                </Text>
                <Text style={[styles.itemQty, { flex: 1, textAlign: 'center' }]}>
                  {item.cantidad}
                </Text>
                <Text style={[styles.itemPrice, { flex: 1, textAlign: 'right' }]}>
                  {parseFloat(item.precio_unitario).toFixed(2)}
                </Text>
                <Text style={[styles.itemSubtotal, { flex: 1, textAlign: 'right' }]}>
                  {parseFloat(item.subtotal).toFixed(2)}
                </Text>
              </View>
            ))}
          </ScrollView>

          <Divider style={styles.divider} />

          {/* Totals */}
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>OP. GRAVADA (Subtotal):</Text>
              <Text style={styles.totalVal}>S/. {parseFloat(sale.subtotal || 0).toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>I.G.V. (18%):</Text>
              <Text style={styles.totalVal}>S/. {parseFloat(sale.igv || 0).toFixed(2)}</Text>
            </View>
            {parseFloat(sale.descuento || 0) > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>DESCUENTO:</Text>
                <Text style={[styles.totalVal, { color: COLORS.error }]}>
                  - S/. {parseFloat(sale.descuento).toFixed(2)}
                </Text>
              </View>
            )}
            <View style={[styles.totalRow, styles.grandTotalRow]}>
              <Text style={styles.grandTotalLabel}>TOTAL A PAGAR:</Text>
              <Text style={styles.grandTotalVal}>S/. {parseFloat(sale.total || 0).toFixed(2)}</Text>
            </View>
          </View>

          {/* Footer Note */}
          <View style={styles.ticketFooter}>
            <Text style={styles.footerThanks}>¡Gracias por su preferencia!</Text>
            <Text style={styles.footerHash}>Representación impresa de la Boleta Electrónica</Text>
          </View>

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

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  ticketCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    position: 'relative',
  },
  brandContainer: {
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  brandSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  brandAddress: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  brandPhone: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  closeBtn: {
    position: 'absolute',
    top: -10,
    right: -10,
  },
  dividerDashed: {
    marginVertical: 10,
    borderStyle: 'dashed',
    borderWidth: 0.5,
    borderColor: '#CBD5E1',
  },
  receiptMeta: {
    alignItems: 'center',
    marginVertical: 6,
  },
  receiptType: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },
  receiptNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.secondary,
    marginTop: 2,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 2,
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  metaVal: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    marginVertical: 8,
    backgroundColor: '#E2E8F0',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 4,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 4,
  },
  colHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  itemsList: {
    maxHeight: 180,
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemQty: {
    fontSize: 11,
    color: COLORS.text,
  },
  itemPrice: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  itemSubtotal: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalsContainer: {
    marginTop: 6,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  totalLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  totalVal: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  grandTotalRow: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
  },
  grandTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  grandTotalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary,
  },
  ticketFooter: {
    alignItems: 'center',
    marginVertical: 12,
  },
  footerThanks: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  footerHash: {
    fontSize: 9,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeModalBtn: {
    borderRadius: 10,
    marginTop: 6,
  },
});
