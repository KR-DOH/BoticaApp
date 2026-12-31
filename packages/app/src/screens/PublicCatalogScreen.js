import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Searchbar, Chip, ActivityIndicator } from 'react-native-paper';
import PaginationBar from '../components/PaginationBar';
import { productsService } from '../services/api';
import { COLORS } from '../constants';

const PAGE_SIZE = 12;
const fallbackImage = 'http://localhost:3000/uploads/productos/paracetamol-500mg.jpg';

const SORT_ITEMS = [
  { key: 'nombre_asc', label: 'A–Z' },
  { key: 'precio_asc', label: 'Menor precio' },
  { key: 'precio_desc', label: 'Mayor precio' },
];

export default function PublicCatalogScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Todas']);
  const [category, setCategory] = useState('Todas');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('nombre_asc');
  const [rxFilter, setRxFilter] = useState('all'); // 'all' | 'true' | 'false'
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);

  // Reset to page 1 when filters change
  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };
  const handleCategoryChange = (val) => {
    setCategory(val);
    setPage(1);
  };
  const handleSortChange = (val) => {
    setSort(val);
    setPage(1);
  };
  const handleRxToggle = (val) => {
    setRxFilter((prev) => (prev === val ? 'all' : val));
    setPage(1);
  };
  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    if (listRef.current && listRef.current.scrollToOffset) {
      listRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  };

  useEffect(() => {
    let mounted = true;
    productsService.getCategories()
      .then((res) => {
        if (mounted) {
          setCategories([...new Set(['Todas', ...(res.categories || [])])]);
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadCatalog = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: PAGE_SIZE,
          sort,
        };
        if (search.trim()) params.search = search.trim();
        if (category !== 'Todas') params.categoria = category;
        if (rxFilter !== 'all') params.requiereReceta = rxFilter;

        const res = await productsService.getAll(params);
        if (mounted) {
          setProducts(res.products || []);
          setTotal(res.total || 0);
          setTotalPages(res.totalPages || 1);
        }
      } catch (error) {
        if (mounted) {
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadCatalog();
    return () => { mounted = false; };
  }, [search, category, sort, rxFilter, page]);

  const renderProduct = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={() => navigation.navigate('Login')}>
      <Image source={{ uri: item.imagen_url || fallbackImage }} style={styles.image} resizeMode="contain" />
      <View style={styles.cardBody}>
        <Text style={styles.category}>{item.categoria || 'General'}</Text>
        <Text style={styles.name} numberOfLines={2}>{item.nombre}</Text>
        <Text style={styles.description} numberOfLines={2}>{item.descripcion || 'Producto farmacéutico certificado.'}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>S/ {Number(item.precio || 0).toFixed(2)}</Text>
          <Text style={item.stock > 0 ? styles.available : styles.unavailable}>
            {item.stock > 0 ? 'Disponible' : 'Agotado'}
          </Text>
        </View>
        {item.requiere_receta && <Text style={styles.prescription}>Requiere receta médica</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>Catálogo de salud</Text>
        <Text style={styles.subtitle}>
          Explora los {total} productos disponibles con búsqueda, filtros y paginación.
        </Text>
        <Searchbar
          placeholder="Buscar por nombre, principio activo o código..."
          value={search}
          onChangeText={handleSearchChange}
          style={styles.search}
        />
      </View>

      <View style={styles.filtersBox}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
          {categories.map((item) => (
            <Chip
              key={item}
              selected={item === category}
              onPress={() => handleCategoryChange(item)}
              style={[styles.chip, item === category && styles.chipActive]}
              textStyle={item === category ? styles.chipTextActive : undefined}
            >
              {item}
            </Chip>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subFilterRow}>
          {SORT_ITEMS.map((opt) => (
            <Chip
              key={opt.key}
              selected={sort === opt.key}
              onPress={() => handleSortChange(opt.key)}
              compact
              style={styles.subChip}
            >
              {opt.label}
            </Chip>
          ))}
          <Chip
            selected={rxFilter === 'false'}
            onPress={() => handleRxToggle('false')}
            compact
            style={styles.subChip}
          >
            Venta libre
          </Chip>
          <Chip
            selected={rxFilter === 'true'}
            onPress={() => handleRxToggle('true')}
            compact
            style={styles.subChip}
          >
            Con receta
          </Chip>
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={styles.loading} />
      ) : (
        <FlatList
          ref={listRef}
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.columns}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>No encontramos productos con esos criterios.</Text>}
          ListFooterComponent={
            <PaginationBar
              page={page}
              totalPages={totalPages}
              totalItems={total}
              itemLabel="productos"
              onPageChange={handlePageChange}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  hero: { backgroundColor: COLORS.primaryDark, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 20 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#DCFCE7', fontSize: 13, lineHeight: 19, marginTop: 4, maxWidth: 560 },
  search: { marginTop: 16, borderRadius: 10, backgroundColor: '#FFFFFF' },
  filtersBox: { backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingBottom: 8 },
  categoryRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, alignItems: 'center' },
  subFilterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 4, alignItems: 'center' },
  chip: { backgroundColor: COLORS.surfaceVariant },
  chipActive: { backgroundColor: COLORS.primaryLight },
  chipTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  subChip: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' },
  list: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 28 },
  columns: { gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, overflow: 'hidden', flex: 1, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  image: { width: '100%', height: 150, backgroundColor: '#FFFFFF' },
  cardBody: { padding: 13 },
  category: { color: COLORS.primary, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  name: { color: COLORS.text, fontSize: 14, fontWeight: '800', marginTop: 4, minHeight: 36 },
  description: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 16, marginTop: 4, minHeight: 32 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  price: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  available: { color: COLORS.success, fontSize: 11, fontWeight: '700' },
  unavailable: { color: COLORS.error, fontSize: 11, fontWeight: '700' },
  prescription: { color: COLORS.secondary, fontSize: 10, fontWeight: '700', marginTop: 6 },
  loading: { marginTop: 60 },
  empty: { color: COLORS.textSecondary, textAlign: 'center', padding: 40 },
});
