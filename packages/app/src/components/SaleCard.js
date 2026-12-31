import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Avatar, IconButton } from 'react-native-paper';
import { COLORS } from '../constants';

export default function SaleCard({ sale, onViewReceipt }) {
  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'Tarjeta':
        return 'credit-card-outline';
      case 'Yape':
      case 'Plin':
        return 'cellphone-check';
      case 'Transferencia':
        return 'bank-transfer';
      default:
        return 'cash';
    }
  };

  const getPaymentMethodColor = (method) => {
    switch (method) {
      case 'Tarjeta':
        return COLORS.secondary;
      case 'Yape':
        return COLORS.purple;
      case 'Plin':
        return COLORS.teal;
      default:
        return COLORS.primary;
    }
  };

  const itemCount = sale.detalles ? sale.detalles.reduce((sum, d) => sum + d.cantidad, 0) : 0;
  const paymentColor = getPaymentMethodColor(sale.metodo_pago);

  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <View style={styles.leftHeader}>
            <Avatar.Icon
              size={40}
              icon={getPaymentMethodIcon(sale.metodo_pago)}
              style={[styles.avatar, { backgroundColor: `${paymentColor}15` }]}
              color={paymentColor}
            />
            <View style={styles.titleContainer}>
              <Text style={styles.receiptNumber}>
                {sale.numero_comprobante || `Venta #${sale.id}`}
              </Text>
              <Text style={styles.clientName} numberOfLines={1}>
                {sale.cliente_nombre || 'Público General'}
              </Text>
            </View>
          </View>
          <View style={[styles.paymentBadge, { backgroundColor: `${paymentColor}15` }]}>
            <Text style={[styles.paymentText, { color: paymentColor }]}>
              {sale.metodo_pago}
            </Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Fecha y Hora</Text>
            <Text style={styles.detailValue}>
              {new Date(sale.fecha).toLocaleString('es-PE', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Unidades</Text>
            <Text style={styles.detailValue}>{itemCount} productos</Text>
          </View>
          <View style={styles.detailItemRight}>
            <Text style={styles.detailLabel}>Total Venta</Text>
            <Text style={styles.totalValue}>
              S/. {parseFloat(sale.total || 0).toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.viewReceiptBtn}
            onPress={() => onViewReceipt(sale)}
            activeOpacity={0.8}
          >
            <IconButton icon="receipt" size={16} iconColor={COLORS.primary} style={styles.btnIcon} />
            <Text style={styles.viewReceiptText}>Ver Comprobante Detallado</Text>
          </TouchableOpacity>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 6,
    marginHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  content: {
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    borderRadius: 10,
  },
  titleContainer: {
    marginLeft: 10,
    flex: 1,
  },
  receiptNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  clientName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentText: {
    fontSize: 11,
    fontWeight: '700',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  detailItem: {
    flex: 1,
  },
  detailItemRight: {
    alignItems: 'flex-end',
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 2,
  },
  actionRow: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    paddingTop: 6,
  },
  viewReceiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnIcon: {
    margin: 0,
    padding: 0,
  },
  viewReceiptText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 4,
  },
});