import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { Searchbar, Button, Card, Avatar, IconButton } from 'react-native-paper';
import SupplierModal from '../components/SupplierModal';
import EmptyState from '../components/EmptyState';
import { suppliersService } from '../services/api';
import { COLORS } from '../constants';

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
          style={styles.newBtn}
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
          <Card style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <View style={styles.topRow}>
                <Avatar.Icon
                  size={46}
                  icon="truck-delivery"
                  style={styles.avatar}
                  color={COLORS.secondary}
                />
                <View style={styles.supplierInfo}>
                  <Text style={styles.supplierName}>{item.nombre}</Text>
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
                    style={styles.zeroMargin}
                  />
                  <IconButton
                    icon="trash-can-outline"
                    size={20}
                    iconColor={COLORS.error}
                    onPress={() => handleDeleteSupplier(item)}
                    style={styles.zeroMargin}
                  />
                </View>
              </View>

              {item.contacto ? (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Contacto:</Text>
                  <Text style={styles.metaVal}>{item.contacto}</Text>
                </View>
              ) : null}

              {item.telefono ? (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Teléfono:</Text>
                  <Text
                    style={[styles.metaVal, styles.linkText]}
                    onPress={() => Linking.openURL(`tel:${item.telefono}`)}
                  >
                    {item.telefono}
                  </Text>
                </View>
              ) : null}

              {item.email ? (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Email:</Text>
                  <Text
                    style={[styles.metaVal, styles.linkText]}
                    onPress={() => Linking.openURL(`mailto:${item.email}`)}
                  >
                    {item.email}
                  </Text>
                </View>
              ) : null}

              {item.direccion ? (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Dirección:</Text>
                  <Text style={styles.metaVal}>{item.direccion}</Text>
                </View>
              ) : null}

              {item.productos && item.productos.length > 0 && (
                <View style={styles.productsBadge}>
                  <Text style={styles.productsBadgeText}>
                    📦 {item.productos.length} producto(s) suministrado(s)
                  </Text>
                </View>
              )}
            </Card.Content>
          </Card>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.secondary]} />}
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
    backgroundColor: '#F8F9FA',
  },
  searchSection: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  searchBar: {
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    elevation: 0,
  },
  searchInput: {
    fontSize: 13,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  newBtn: {
    borderRadius: 10,
  },
  btnLabel: {
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    marginVertical: 6,
    marginHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  cardContent: {
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    backgroundColor: COLORS.secondaryLight,
    borderRadius: 12,
  },
  supplierInfo: {
    flex: 1,
    marginLeft: 10,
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
  },
  actionButtons: {
    flexDirection: 'row',
  },
  metaRow: {
    flexDirection: 'row',
    paddingVertical: 2,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    width: 80,
  },
  metaVal: {
    fontSize: 12,
    color: COLORS.text,
    flex: 1,
  },
  linkText: {
    color: COLORS.secondary,
    fontWeight: '600',
  },
  productsBadge: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  productsBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  zeroMargin: {
    margin: 0,
  },
  listContent: {
    paddingBottom: 30,
  },
});
