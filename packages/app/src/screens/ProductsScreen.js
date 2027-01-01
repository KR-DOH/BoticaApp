import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Searchbar, Button, Dialog, Portal } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { addItem } from '../store/slices/cartSlice';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import EmptyState from '../components/EmptyState';
import PaginationBar from '../components/PaginationBar';
import { productsService, suppliersService } from '../services/api';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants';

const PAGE_SIZE = 12;

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Todas']);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Delete Dialog State
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const dispatch = useDispatch();

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: PAGE_SIZE,
      };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCategory !== 'Todas') params.categoria = selectedCategory;
      if (lowStockOnly) params.lowStock = 'true';

      const [prodsRes, catsRes, suppRes] = await Promise.allSettled([
        productsService.getAll(params),
        productsService.getCategories(),
        suppliersService.getAll(),
      ]);

      if (prodsRes.status === 'fulfilled' && prodsRes.value.success) {
        setProducts(prodsRes.value.products || []);
        setTotal(prodsRes.value.total || 0);
        setTotalPages(prodsRes.value.totalPages || 1);
      }
      if (catsRes.status === 'fulfilled' && catsRes.value.categories) {
        setCategories([...new Set(['Todas', ...catsRes.value.categories])]);
      }
      if (suppRes.status === 'fulfilled' && suppRes.value.suppliers) {
        setSuppliers(suppRes.value.suppliers);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, selectedCategory, lowStockOnly, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const handleAddToCart = (product) => {
    dispatch(addItem(product));
    Alert.alert(
      'Producto Añadido',
      `"${product.nombre}" ha sido añadido a la caja (POS).`,
      [
        { text: 'Seguir en catálogo', style: 'cancel' },
        { text: 'Ir al POS', onPress: () => navigation.navigate('Sales') },
      ]
    );
  };

  const handleSaveProduct = async (productData) => {
    if (editingProduct) {
      await productsService.update(editingProduct.id, productData);
    } else {
      await productsService.create(productData);
    }
    loadProducts();
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await productsService.delete(productToDelete.id);
      setDeleteDialogVisible(false);
      setProductToDelete(null);
      loadProducts();
    } catch (err) {
      Alert.alert('Error', err.message || 'No se pudo eliminar el producto');
    }
  };

  return (
    <View style={styles.container}>
      {/* Search & Filters Header */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Buscar por nombre, código o fórmula..."
          onChangeText={(val) => {
            setSearchQuery(val);
            setPage(1);
          }}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={COLORS.primary}
          placeholderTextColor={COLORS.textMuted}
        />

        {/* Categories Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryList}
          contentContainerStyle={styles.categoryContainer}
        >
          <TouchableOpacity
            style={[styles.categoryChip, lowStockOnly && styles.lowStockChipActive]}
            onPress={() => {
              setLowStockOnly((prev) => !prev);
              setPage(1);
            }}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Filtrar productos con bajo stock"
            accessibilityState={{ selected: lowStockOnly }}
          >
            <Text style={[styles.categoryText, lowStockOnly && styles.lowStockTextActive]}>
              Bajo stock
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                onPress={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Categoría ${cat}`}
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <Text style={styles.resultCount}>
          Mostrando {products.length} de {total} {total === 1 ? 'medicamento' : 'medicamentos'}
        </Text>
        <Button
          mode="contained"
          icon="plus"
          onPress={() => {
            setEditingProduct(null);
            setModalVisible(true);
          }}
          buttonColor={COLORS.primary}
          textColor={COLORS.surface}
          style={styles.newProductBtn}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
        >
          Nuevo Producto
        </Button>
      </View>

      {/* Products FlatList */}
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onAddToCart={handleAddToCart}
            onEdit={(p) => {
              setEditingProduct(p);
              setModalVisible(true);
            }}
            onDelete={(p) => {
              setProductToDelete(p);
              setDeleteDialogVisible(true);
            }}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          !loading && (
            <EmptyState
              icon="pill-off"
              title="No se encontraron medicamentos"
              description="Intente con otro término de búsqueda o seleccione otra categoría."
              buttonText="Registrar Nuevo Medicamento"
              onButtonPress={() => {
                setEditingProduct(null);
                setModalVisible(true);
              }}
            />
          )
        }
        ListFooterComponent={
          <View style={styles.paginationWrapper}>
            <PaginationBar
              page={page}
              totalPages={totalPages}
              totalItems={total}
              itemLabel="medicamentos"
              onPageChange={setPage}
            />
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Product Create / Edit Modal */}
      <ProductModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveProduct}
        initialData={editingProduct}
        suppliers={suppliers}
      />

      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog
          visible={deleteDialogVisible}
          onDismiss={() => setDeleteDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title style={styles.dialogTitle}>¿Eliminar Medicamento?</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogText}>
              ¿Está seguro de desactivar del catálogo el producto "{productToDelete?.nombre}"?
            </Text>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button
              textColor={COLORS.textSecondary}
              contentStyle={styles.btnContent}
              onPress={() => setDeleteDialogVisible(false)}
            >
              Cancelar
            </Button>
            <Button
              textColor={COLORS.error}
              contentStyle={styles.btnContent}
              onPress={confirmDeleteProduct}
            >
              Eliminar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
    paddingTop: SPACING.md,
    paddingBottom: 12,
    paddingHorizontal: SPACING.md,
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
  categoryList: {
    marginTop: 12,
  },
  categoryContainer: {
    paddingRight: SPACING.md,
    alignItems: 'center',
  },
  categoryChip: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: SPACING.sm,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  lowStockChipActive: {
    backgroundColor: COLORS.warningLight,
    borderColor: COLORS.warning,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  categoryTextActive: {
    color: COLORS.surface,
  },
  lowStockTextActive: {
    color: COLORS.warning,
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
  newProductBtn: {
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
  listContent: {
    paddingBottom: 32,
  },
  paginationWrapper: {
    paddingHorizontal: 12,
  },
  dialog: {
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    elevation: 0,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  dialogText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  dialogActions: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
  },
});
