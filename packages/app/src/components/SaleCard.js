import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Receipt,
  Banknote,
  CreditCard,
  Smartphone,
  ArrowLeftRight,
} from 'lucide-react-native';
import { COLORS } from '../constants';

function getReceiptMeta(sale) {
  const type = String(sale?.tipo_comprobante || '').trim();
  const num = String(sale?.numero_comprobante || '').toUpperCase();

  if (type === 'Factura' || num.startsWith('F')) {
    return {
      series: 'F001',
      label: 'Factura',
      color: COLORS.secondary,
      bg: COLORS.secondaryLight,
      border: COLORS.secondary,
    };
  }
  if (type === 'Nota de Venta' || num.startsWith('NV')) {
    return {
      series: 'NV01',
      label: 'Nota de Venta',
      color: COLORS.warning,
      bg: COLORS.warningLight,
      border: COLORS.warning,
    };
  }
  return {
    series: 'B001',
    label: 'Boleta',
    color: COLORS.primary,
    bg: COLORS.primaryLight,
    border: COLORS.border,
  };
}

function getPaymentMeta(method) {
  switch (method) {
    case 'Tarjeta':
      return {
        Icon: CreditCard,
        color: COLORS.secondary,
        bg: COLORS.secondaryLight,
      };
    case 'Yape':
      return {
        Icon: Smartphone,
        color: COLORS.purple,
        bg: COLORS.purpleLight,
      };
    case 'Plin':
      return {
        Icon: Smartphone,
        color: COLORS.teal,
        bg: COLORS.tealLight,
      };
    case 'Transferencia':
      return {
        Icon: ArrowLeftRight,
        color: COLORS.indigo,
        bg: COLORS.indigoLight,
      };
    default:
      return {
        Icon: Banknote,
        color: COLORS.primary,
        bg: COLORS.primaryLight,
      };
  }
}

export default function SaleCard({ sale, onViewReceipt }) {
  const receiptMeta = getReceiptMeta(sale);
  const paymentMeta = getPaymentMeta(sale.metodo_pago);
  const PaymentIcon = paymentMeta.Icon;

  const itemCount = Array.isArray(sale.detalles)
    ? sale.detalles.reduce((sum, d) => sum + (parseInt(d.cantidad, 10) || 0), 0)
    : 0;

  const formattedDate = sale.fecha
    ? new Date(sale.fecha).toLocaleString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

  const receiptNumber =
    sale.numero_comprobante || `${receiptMeta.series}-${String(sale.id || 1).padStart(6, '0')}`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.leftHeader}>
          <View
            style={[
              styles.seriesBadge,
              { backgroundColor: receiptMeta.bg, borderColor: receiptMeta.border },
            ]}
          >
            <Text style={[styles.seriesText, { color: receiptMeta.color }]}>
              {receiptMeta.series}
            </Text>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.receiptNumber} numberOfLines={1}>
              {receiptNumber}
            </Text>
            <Text style={styles.clientName} numberOfLines={1}>
              {sale.cliente_nombre || 'Público General'}
            </Text>
          </View>
        </View>

        <View style={[styles.paymentBadge, { backgroundColor: paymentMeta.bg }]}>
          <PaymentIcon size={14} color={paymentMeta.color} strokeWidth={2} />
          <Text style={[styles.paymentText, { color: paymentMeta.color }]}>
            {sale.metodo_pago || 'Efectivo'}
          </Text>
        </View>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Fecha y hora</Text>
          <Text style={[styles.detailValue, styles.tabular]}>{formattedDate}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Unidades</Text>
          <Text style={[styles.detailValue, styles.tabular]}>
            {itemCount} {itemCount === 1 ? 'producto' : 'productos'}
          </Text>
        </View>
        <View style={styles.detailItemRight}>
          <Text style={styles.detailLabel}>Total venta</Text>
          <Text style={[styles.totalValue, styles.tabular]}>
            S/ {parseFloat(sale.total || 0).toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.viewReceiptBtn}
          onPress={() => onViewReceipt && onViewReceipt(sale)}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Ver ${receiptMeta.label} ${receiptNumber}`}
        >
          <Receipt size={16} color={COLORS.primary} strokeWidth={2} />
          <Text style={styles.viewReceiptText}>Ver Boleta / Ticket</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 6,
    marginHorizontal: 12,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  seriesBadge: {
    minWidth: 50,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seriesText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  titleContainer: {
    marginLeft: 10,
    flex: 1,
    minWidth: 0,
  },
  receiptNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  clientName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  paymentText: {
    fontSize: 11,
    fontWeight: '700',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    gap: 8,
  },
  detailItem: {
    flex: 1,
    minWidth: 0,
  },
  detailItemRight: {
    alignItems: 'flex-end',
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.dark,
    marginTop: 2,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  actionRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  viewReceiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  viewReceiptText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
