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
import { Searchbar, Button, IconButton, Icon } from 'react-native-paper';
import RecipeModal from '../components/RecipeModal';
import EmptyState from '../components/EmptyState';
import { recipesService } from '../services/api';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants';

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
      Alert.alert(
        'Receta Despachada',
        `La receta médica de "${recipe.paciente_nombre}" fue atendida exitosamente.`
      );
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
      {/* Header Search & Status Filter */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Buscar por paciente, médico o diagnóstico..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={COLORS.purple}
          placeholderTextColor={COLORS.textMuted}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContainer}
        >
          {STATUS_FILTERS.map((st) => {
            const isSelected = selectedStatus === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setSelectedStatus(st)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Filtrar recetas por estado ${st}`}
                accessibilityState={{ selected: isSelected }}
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
          textColor={COLORS.surface}
          style={styles.newBtn}
          contentStyle={styles.btnContent}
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
            <View style={styles.card}>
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
                    {
                      backgroundColor: isPending ? COLORS.warningLight : COLORS.successLight,
                      borderColor: isPending ? COLORS.warning : COLORS.success,
                    },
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
                <Icon source="doctor" size={18} color={COLORS.purple} />
                <Text style={styles.doctorName}>
                  {item.medico} {item.colegiatura_medico ? `(${item.colegiatura_medico})` : ''}
                </Text>
              </View>

              {item.diagnostico ? (
                <View style={styles.diagnosisBox}>
                  <Text style={styles.diagLabel}>Diagnóstico</Text>
                  <Text style={styles.diagText}>{item.diagnostico}</Text>
                </View>
              ) : null}

              <View style={styles.detailsBox}>
                <Text style={styles.detailsLabel}>Prescripción farmacéutica</Text>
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
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={`Despachar receta de ${item.paciente_nombre}`}
                    >
                      <Icon source="check-circle" size={18} color={COLORS.surface} />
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
                    style={styles.iconBtn}
                    accessibilityLabel={`Editar receta de ${item.paciente_nombre}`}
                  />

                  <IconButton
                    icon="trash-can-outline"
                    size={20}
                    iconColor={COLORS.error}
                    onPress={() => handleDelete(item)}
                    style={styles.iconBtn}
                    accessibilityLabel={`Eliminar receta de ${item.paciente_nombre}`}
                  />
                </View>
              </View>
            </View>
          );
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.purple]}
          />
        }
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
  filterScroll: {
    marginTop: 12,
  },
  filterContainer: {
    alignItems: 'center',
  },
  filterChip: {
    minHeight: 44,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: SPACING.sm,
  },
  filterChipActive: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.surface,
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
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
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  doctorName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    flex: 1,
  },
  diagnosisBox: {
    backgroundColor: COLORS.lightGray,
    padding: 10,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  diagLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  diagText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.dark,
    marginTop: 2,
  },
  detailsBox: {
    backgroundColor: COLORS.purpleLight,
    padding: 12,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.purple,
  },
  detailsLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dark,
  },
  detailsText: {
    fontSize: 13,
    color: COLORS.dark,
    marginTop: 4,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    gap: SPACING.sm,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  dispenseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.success,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: 4,
  },
  dispenseText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  iconBtn: {
    margin: 0,
    width: 44,
    height: 44,
  },
  listContent: {
    paddingBottom: 32,
  },
});
