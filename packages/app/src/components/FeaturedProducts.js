import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Card } from 'react-native-paper';
import { Pill, CheckCircle } from 'lucide-react-native';
import { productsService } from '../services/api';
import { COLORS } from '../constants';

const fallbackImage = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80';

export default function FeaturedProducts({ onProductPress }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let mounted = true;
    productsService.getAll({ limit: 4 })
      .then((response) => {
        if (mounted) setProducts(response.products || []);
      })
      .catch(() => {
        if (mounted) setProducts([]);
      });
    return () => { mounted = false; };
  }, []);

  const renderProduct = ({ item }) => {
    return (
      <TouchableOpacity style={styles.cardWrapper} activeOpacity={0.85} onPress={onProductPress}>
        <Card style={styles.productCard}>
          <Image source={{ uri: item.imagen_url || fallbackImage }} style={styles.productImage} resizeMode="contain" />
          <Card.Content style={styles.productContent}>
            <View style={styles.topRow}>
              <View style={styles.productIconWrap}>
                <Pill size={26} color={COLORS.primary} strokeWidth={2.2} />
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{item.categoria || 'General'}</Text>
              </View>
            </View>

            <Text style={styles.productName} numberOfLines={1}>
              {item.nombre}
            </Text>
            <Text style={styles.productDesc} numberOfLines={2}>
              {item.descripcion || 'Producto farmacéutico certificado.'}
            </Text>

            <View style={styles.bottomRow}>
              <View>
                <Text style={styles.priceLabel}>Precio</Text>
                <Text style={styles.priceValue}>S/ {Number(item.precio || 0).toFixed(2)}</Text>
              </View>
              <View style={styles.stockBadge}>
                <CheckCircle size={14} color="#10B981" strokeWidth={2.5} />
                <Text style={styles.stockText}>{item.stock > 0 ? 'En Stock' : 'Agotado'}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.section}>
      <View style={styles.headerContainer}>
        <Text style={styles.sectionTitle}>Medicamentos y Productos Destacados</Text>
        <Text style={styles.sectionSubtitle}>
          Selección de fórmulas farmacéuticas y suministros de mayor demanda con entrega inmediata
        </Text>
      </View>

      <View style={styles.gridContainer}>
        {products.map((item) => (
          <View key={item.id} style={styles.gridItem}>
            {renderProduct({ item })}
          </View>
        ))}
      </View>
      {products.length === 0 && <Text style={styles.empty}>Consulta nuestro catálogo para ver los productos disponibles.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingVertical: 48,
    paddingHorizontal: 20,
    backgroundColor: '#F8FAFC',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
    maxWidth: 800,
    alignSelf: 'center',
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 600,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'stretch',
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
    gap: 16,
  },
  gridItem: {
    width: '100%',
    maxWidth: 270,
    minWidth: 240,
  },
  cardWrapper: {
    width: '100%',
  },
  productCard: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  productImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  productContent: {
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  productIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  productName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
  },
  productDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 18,
    minHeight: 36,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.primary,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  stockText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  empty: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
});