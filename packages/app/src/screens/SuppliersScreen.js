import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
  Linking,
  TouchableOpacity,
} from 'react-native';
import { Searchbar, Button, Avatar, IconButton, Icon } from 'react-native-paper';
import SupplierModal from '../components/SupplierModal';
import EmptyState from '../components/EmptyState';
import { suppliersService } from '../services/api';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants';

export default function SuppliersScreen() {
  const [suppliers, setSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

  const loadSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await suppliersService.getAll(params);
      if (res.success) {
        setSuppliers(res.suppliers || []);
      }
    } catch (err) {
      console.error('Error loading suppliers:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSuppliers();
  };

  const handleSaveSupplier = async (data) => {
    if (editingSupplier) {
      await suppliersService.update(editingSupplier.id, data);
    } else {
      await suppliersService.create(data);
    }
    loadSuppliers();
  };

  const handleDeleteSupplier = (supplier) => {
    Alert.alert(
      '¿Eliminar Proveedor?',
      `¿Está seguro de eliminar al proveedor "${supplier.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await suppliersService.delete(supplier.id);
            loadSuppliers();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Buscar por razón social, RUC o contacto..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={COLORS.secondary}
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <Text style={styles.resultCount}>
          {suppliers.length} {suppliers.length === 1 ? 'proveedor registrado' : 'proveedores registrados'}
        </Text>
        <Button
          mode="contained"
          icon="plus"
          onPress={() => {
            setEditingSupplier(null);
            setModalVisible(true);
          }}
          buttonColor={COLORS.secondary}
          textColor={COLORS.surface}
          style={styles.newBtn}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
        >
          Nuevo Proveedor
        </Button>
      </View>

      {/* Suppliers List */}
      <FlatList
        data={suppliers}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Avatar.Icon
                size={44}
                icon="truck-delivery"
                style={styles.avatar}
                color={COLORS.secondary}
              />
              <View style={styles.supplierInfo}>
                <Text style={styles.supplierName} numberOfLines={2}>
                  {item.nombre}
                </Text>
                <Text style={styles.supplierRuc}>RUC: {item.ruc}</Text>
              </View>
              <View style={styles.actionButtons}>
                <IconButton
                  icon="pencil-outline"
                  size={20}
                  iconColor={COLORS.secondary}
                  onPress={() => {
                    setEditingSupplier(item);
                    setModalVisible(true);
                  }}
                  style={styles.iconBtn}
                  accessibilityLabel={`Editar proveedor ${item.nombre}`}
                />
                <IconButton
                  icon="trash-can-outline"
                  size={20}
                  iconColor={COLORS.error}
                  onPress={() => handleDeleteSupplier(item)}
                  style={styles.iconBtn}
                  accessibilityLabel={`Eliminar proveedor ${item.nombre}`}
                />
              </View>
            </View>

            <View style={styles.detailsSection}>
              {item.contacto ? (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Contacto</Text>
                  <Text style={styles.metaVal}>{item.contacto}</Text>
                </View>
              ) : null}

              {item.telefono ? (
                <TouchableOpacity
                  style={styles.metaRow}
                  onPress={() => Linking.openURL(`tel:${item.telefono}`)}
                  accessibilityRole="link"
                  accessibilityLabel={`Llamar a ${item.telefono}`}
                >
                  <Text style={styles.metaLabel}>Teléfono</Text>
                  <Text style={[styles.metaVal, styles.linkText]}>{item.telefono}</Text>
                </TouchableOpacity>
              ) : null}

              {item.email ? (
                <TouchableOpacity
                  style={styles.metaRow}
                  onPress={() => Linking.openURL(`mailto:${item.email}`)}
                  accessibilityRole="link"
                  accessibilityLabel={`Enviar correo a ${item.email}`}
                >
                  <Text style={styles.metaLabel}>Correo</Text>
                  <Text style={[styles.metaVal, styles.linkText]}>{item.email}</Text>
                </TouchableOpacity>
              ) : null}

              {item.direccion ? (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Dirección</Text>
                  <Text style={styles.metaVal}>{item.direccion}</Text>
                </View>
              ) : null}
            </View>

            {item.productos && item.productos.length > 0 && (
              <View style={styles.productsBadge}>
                <Icon source="package-variant-closed" size={16} color={COLORS.primary} />
                <Text style={styles.productsBadgeText}>
                  {item.productos.length} producto(s) suministrado(s)
                </Text>
              </View>
            )}
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.secondary]}
          />
        }
        ListEmptyComponent={
          !loading && (
            <EmptyState
              icon="truck-delivery-outline"
              title="No hay proveedores registrados"
              description="Registre laboratorios y distribuidores para vincularlos a su catálogo de medicamentos."
              buttonText="Registrar Proveedor"
              onButtonPress={() => {
                setEditingSupplier(null);
                setModalVisible(true);
              }}
            />
          )
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Supplier Modal */}
      <SupplierModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveSupplier}
        initialData={editingSupplier}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  searchBar: {
    backgroundColor: COLORS.lightGray,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    elevation: 0,
    minHeight: 48,
  },
  searchInput: {
    fontSize: 14,
    color: COLORS.dark,
  },
  actionBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    gap: SPACING.sm,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  newBtn: {
    borderRadius: BORDER_RADIUS.md,
    elevation: 0,
  },
  btnContent: {
    minHeight: 44,
    paddingHorizontal: 4,
  },
  btnLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    marginVertical: 6,
    marginHorizontal: SPACING.md,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    backgroundColor: COLORS.secondaryLight,
    borderRadius: BORDER_RADIUS.md,
  },
  supplierInfo: {
    flex: 1,
    marginLeft: 12,
    paddingRight: SPACING.xs,
  },
  supplierName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  supplierRuc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    margin: 0,
    width: 44,
    height: 44,
  },
  detailsSection: {
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 3,
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    width: 84,
  },
  metaVal: {
    fontSize: 13,
    color: COLORS.dark,
    flex: 1,
    lineHeight: 18,
  },
  linkText: {
    color: COLORS.secondary,
    fontWeight: '600',
  },
  productsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  productsBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listContent: {
    paddingBottom: 32,
  },
});
