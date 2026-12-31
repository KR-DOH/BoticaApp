import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Card, Avatar, IconButton } from 'react-native-paper';
import { COLORS } from '../constants';

export default function ProductCard({
  product,
  onAddToCart,
  onEdit,
  onDelete,
  showActions = true,
}) {
  const stock = product.stock || 0;
  const isOutOfStock = stock === 0;
  const isLowStock = stock > 0 && stock <= (product.stock_minimo || 10);

  const getStockBadge = () => {
    if (isOutOfStock) {
      return { text: 'Agotado', bg: COLORS.errorLight, color: COLORS.error };
    }
    if (isLowStock) {
      return { text: `Bajo Stock (${stock})`, bg: COLORS.warningLight, color: COLORS.warning };
    }
    return { text: `Stock: ${stock}`, bg: COLORS.successLight, color: COLORS.success };
  };

  const badge = getStockBadge();

  return (
    <Card style={styles.card}>
      {product.imagen_url ? (
        <Image source={{ uri: product.imagen_url }} style={styles.productImage} resizeMode="contain" />
      ) : null}
      <Card.Content style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.iconWrapper}>
            <Avatar.Icon
              size={44}
              icon={product.requiere_receta ? 'pill-multiple' : 'pill'}
              style={[styles.avatar, { backgroundColor: product.requiere_receta ? COLORS.secondaryLight : COLORS.primaryLight }]}
              color={product.requiere_receta ? COLORS.secondary : COLORS.primary}
            />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.category}>{product.categoria || 'General'}</Text>
            <Text style={styles.name} numberOfLines={2}>{product.nombre}</Text>
          </View>
          <View style={[styles.stockBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.stockBadgeText, { color: badge.color }]}>{badge.text}</Text>
          </View>
        </View>

        {product.descripcion ? (
          <Text style={styles.description} numberOfLines={2}>
            {product.descripcion}
          </Text>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>Precio Unitario</Text>
            <Text style={styles.priceValue}>S/. {parseFloat(product.precio || 0).toFixed(2)}</Text>
          </View>

          {showActions && (
            <View style={styles.actionButtons}>
              {onAddToCart && (
                <TouchableOpacity
                  style={[styles.cartButton, isOutOfStock && styles.buttonDisabled]}
                  onPress={() => onAddToCart(product)}
                  disabled={isOutOfStock}
                  activeOpacity={0.8}
                >
                  <IconButton icon="cart-plus" size={18} iconColor="#FFFFFF" style={styles.btnIcon} />
                  <Text style={styles.cartButtonText}>Añadir</Text>
                </TouchableOpacity>
              )}

              {onEdit && (
                <IconButton
                  icon="pencil-outline"
                  size={20}
                  iconColor={COLORS.secondary}
                  onPress={() => onEdit(product)}
                  style={styles.actionIcon}
                />
              )}

              {onDelete && (
                <IconButton
                  icon="trash-can-outline"
                  size={20}
                  iconColor={COLORS.error}
                  onPress={() => onDelete(product)}
                  style={styles.actionIcon}
                />
              )}
            </View>
          )}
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
  productImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconWrapper: {
    marginRight: 10,
  },
  avatar: {
    borderRadius: 12,
  },
  headerInfo: {
    flex: 1,
    paddingRight: 8,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  stockBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
    lineHeight: 16,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  priceContainer: {
    justifyContent: 'center',
  },
  priceLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginLeft: 4,
  },
  buttonDisabled: {
    backgroundColor: COLORS.mediumGray,
  },
  btnIcon: {
    margin: 0,
    padding: 0,
    width: 20,
    height: 20,
  },
  cartButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 2,
  },
  actionIcon: {
    margin: 0,
    marginLeft: 4,
  },
});