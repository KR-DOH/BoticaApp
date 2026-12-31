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
import { Searchbar, Button, Card, Avatar, IconButton } from 'react-native-paper';
import RecipeModal from '../components/RecipeModal';
import EmptyState from '../components/EmptyState';
import { recipesService } from '../services/api';
import { COLORS } from '../constants';

const STATUS_FILTERS = ['Todas', 'Pendiente', 'Atendida'];

export default function RecipesScreen() {
  const [recipes, setRecipes] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);

  const loadRecipes = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedStatus !== 'Todas') params.estado = selectedStatus;

      const res = await recipesService.getAll(params);
      if (res.success) {
        setRecipes(res.recipes || []);
      }
    } catch (err) {
      console.error('Error loading recipes:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, selectedStatus]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  const onRefresh = () => {
    setRefreshing(true);
    loadRecipes();
  };

  const handleSaveRecipe = async (data) => {
    if (editingRecipe) {
      await recipesService.update(editingRecipe.id, data);
    } else {
      await recipesService.create(data);
    }
    loadRecipes();
  };

  const handleDispense = async (recipe) => {
    try {
      await recipesService.dispense(recipe.id);
      Alert.alert('Receta Despachada', `La receta médica de "${recipe.paciente_nombre}" fue atendida exitosamente.`);
      loadRecipes();
    } catch (err) {
      Alert.alert('Error', err.message || 'No se pudo despachar la receta.');
    }
  };

  const handleDelete = (recipe) => {
    Alert.alert(
      '¿Eliminar Receta?',
      `¿Desea eliminar la receta del paciente "${recipe.paciente_nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await recipesService.delete(recipe.id);
            loadRecipes();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Search & Filter */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Buscar por paciente, médico o diagnóstico..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={COLORS.purple}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {STATUS_FILTERS.map((st) => {
            const isSelected = selectedStatus === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setSelectedStatus(st)}
              >
                <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <Text style={styles.resultCount}>
          {recipes.length} {recipes.length === 1 ? 'receta encontrada' : 'recetas encontradas'}
        </Text>
        <Button
          mode="contained"
          icon="plus"
          onPress={() => {
            setEditingRecipe(null);
            setModalVisible(true);
          }}
          buttonColor={COLORS.purple}
          style={styles.newBtn}
          labelStyle={styles.btnLabel}
        >
          Nueva Receta
        </Button>
      </View>

      {/* Recipes List */}
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => {
          const isPending = item.estado === 'Pendiente';
          return (
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <View style={styles.topRow}>
                  <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>{item.paciente_nombre}</Text>
                    {item.paciente_documento ? (
                      <Text style={styles.patientDoc}>DNI: {item.paciente_documento}</Text>
                    ) : null}
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: isPending ? COLORS.warningLight : COLORS.successLight },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: isPending ? COLORS.warning : COLORS.success },
                      ]}
                    >
                      {item.estado}
                    </Text>
                  </View>
                </View>

                <View style={styles.doctorRow}>
                  <Avatar.Icon size={24} icon="doctor" style={styles.docIcon} color={COLORS.purple} />
                  <Text style={styles.doctorName}>
                    {item.medico} {item.colegiatura_medico ? `(${item.colegiatura_medico})` : ''}
                  </Text>
                </View>

                {item.diagnostico ? (
                  <View style={styles.diagnosisBox}>
                    <Text style={styles.diagLabel}>Diagnóstico:</Text>
                    <Text style={styles.diagText}>{item.diagnostico}</Text>
                  </View>
                ) : null}

                <View style={styles.detailsBox}>
                  <Text style={styles.detailsLabel}>Prescripción Farmacéutica:</Text>
                  <Text style={styles.detailsText}>{item.detalles}</Text>
                </View>

                <View style={styles.footerRow}>
                  <Text style={styles.dateText}>
                    Emitida: {new Date(item.fecha_emision).toLocaleDateString('es-PE')}
                  </Text>

                  <View style={styles.actionIcons}>
                    {isPending && (
                      <TouchableOpacity
                        style={styles.dispenseBtn}
                        onPress={() => handleDispense(item)}
                      >
                        <IconButton icon="check-circle" size={16} iconColor="#FFFFFF" style={styles.zeroMargin} />
                        <Text style={styles.dispenseText}>Despachar</Text>
                      </TouchableOpacity>
                    )}

                    <IconButton
                      icon="pencil-outline"
                      size={20}
                      iconColor={COLORS.secondary}
                      onPress={() => {
                        setEditingRecipe(item);
                        setModalVisible(true);
                      }}
                      style={styles.zeroMargin}
                    />

                    <IconButton
                      icon="trash-can-outline"
                      size={20}
                      iconColor={COLORS.error}
                      onPress={() => handleDelete(item)}
                      style={styles.zeroMargin}
                    />
                  </View>
                </View>
              </Card.Content>
            </Card>
          );
        }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.purple]} />}
        ListEmptyComponent={
          !loading && (
            <EmptyState
              icon="prescription"
              title="No hay recetas médicas"
              description="Registre las prescripciones de sus pacientes para control de recetas retenidas."
              buttonText="Registrar Receta"
              onButtonPress={() => {
                setEditingRecipe(null);
                setModalVisible(true);
              }}
            />
          )
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Recipe Modal */}
      <RecipeModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveRecipe}
        initialData={editingRecipe}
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
    paddingTop: 14,
    paddingBottom: 10,
    paddingHorizontal: 16,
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
  filterScroll: {
    marginTop: 10,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.purple,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  patientDoc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  docIcon: {
    backgroundColor: 'transparent',
    marginRight: 4,
  },
  doctorName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  diagnosisBox: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  diagLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  diagText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  detailsBox: {
    backgroundColor: '#FAF5FF',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.purple,
  },
  detailsLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.purple,
  },
  detailsText: {
    fontSize: 12,
    color: COLORS.text,
    marginTop: 4,
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dispenseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginRight: 6,
  },
  dispenseText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 2,
  },
  zeroMargin: {
    margin: 0,
  },
  listContent: {
    paddingBottom: 30,
  },
});
