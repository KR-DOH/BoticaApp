import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Searchbar, Chip, ActivityIndicator } from 'react-native-paper';
import { productsService } from '../services/api';
import { COLORS } from '../constants';

const fallbackImage = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80';

export default function PublicCatalogScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Todas']);
  const [category, setCategory] = useState('Todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadCatalog = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'Todas') params.categoria = category;
        const [productsResponse, categoriesResponse] = await Promise.all([
          productsService.getAll(params),
          productsService.getCategories(),
        ]);
        if (mounted) {
          setProducts(productsResponse.products || []);
          const uniqueCats = [...new Set(['Todas', ...(categoriesResponse.categories || [])])];
          setCategories(uniqueCats);
        }
      } catch (error) {
        if (mounted) setProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadCatalog();
    return () => { mounted = false; };
  }, [search, category]);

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
        <Text style={styles.eyebrow}>BOTICAS SAN JUAN</Text>
        <Text style={styles.title}>Catálogo de salud</Text>
        <Text style={styles.subtitle}>Consulta medicamentos y productos disponibles en nuestra red.</Text>
        <Searchbar placeholder="Buscar productos..." value={search} onChangeText={setSearch} style={styles.search} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {categories.map((item) => <Chip key={item} selected={item === category} onPress={() => setCategory(item)} style={styles.chip}>{item}</Chip>)}
      </ScrollView>
      {loading ? <ActivityIndicator color={COLORS.primary} style={styles.loading} /> : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.columns}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>No encontramos productos con esos criterios.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F7' },
  hero: { backgroundColor: '#073B32', paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24 },
  eyebrow: { color: '#8DE1B6', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: '#FFFFFF', fontSize: 30, fontWeight: '800', marginTop: 6 },
  subtitle: { color: '#D8F4E5', fontSize: 14, lineHeight: 20, marginTop: 6, maxWidth: 560 },
  search: { marginTop: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },
  categoryRow: { flexDirection: 'row', gap: 8, padding: 16, alignItems: 'center' },
  chip: { backgroundColor: '#FFFFFF' },
  list: { paddingHorizontal: 16, paddingBottom: 28 },
  columns: { gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 10, overflow: 'hidden', flex: 1, marginBottom: 12, borderWidth: 1, borderColor: '#E2ECE7' },
  image: { width: '100%', height: 150, backgroundColor: '#FFFFFF' },
  cardBody: { padding: 13 },
  category: { color: COLORS.primary, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  name: { color: COLORS.text, fontSize: 15, fontWeight: '800', marginTop: 5, minHeight: 38 },
  description: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 6, minHeight: 34 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  price: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  available: { color: COLORS.success, fontSize: 11, fontWeight: '700' },
  unavailable: { color: COLORS.error, fontSize: 11, fontWeight: '700' },
  prescription: { color: COLORS.secondary, fontSize: 10, fontWeight: '700', marginTop: 8 },
  loading: { marginTop: 60 },
  empty: { color: COLORS.textSecondary, textAlign: 'center', padding: 40 },
});
