import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TextInput, Button, IconButton, Checkbox } from 'react-native-paper';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants';

const CATEGORIES = [
  'Analgésicos',
  'Antibióticos',
  'Antihistamínicos',
  'Vitaminas',
  'Cuidado Personal',
  'Insumos Médicos',
  'Gastroenterología',
  'Dermatología',
  'General',
];

export default function ProductModal({
  visible,
  onClose,
  onSave,
  initialData,
  suppliers = [],
}) {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    costo: '',
    stock: '',
    stock_minimo: '10',
    categoria: 'Analgésicos',
    codigo_barra: '',
    lote: '',
    imagen_url: '',
    proveedor_id: '',
    fecha_vencimiento: '',
    requiere_receta: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        nombre: initialData.nombre || '',
        descripcion: initialData.descripcion || '',
        precio: initialData.precio ? String(initialData.precio) : '',
        costo: initialData.costo ? String(initialData.costo) : '',
        stock: initialData.stock !== undefined ? String(initialData.stock) : '',
        stock_minimo: initialData.stock_minimo !== undefined ? String(initialData.stock_minimo) : '10',
        categoria: initialData.categoria || 'Analgésicos',
        codigo_barra: initialData.codigo_barra || '',
        lote: initialData.lote || '',
        imagen_url: initialData.imagen_url || '',
        proveedor_id: initialData.proveedor_id ? String(initialData.proveedor_id) : '',
        fecha_vencimiento: initialData.fecha_vencimiento || '',
        requiere_receta: !!initialData.requiere_receta,
      });
    } else {
      setFormData({
        nombre: '',
        descripcion: '',
        precio: '',
        costo: '',
        stock: '',
        stock_minimo: '10',
        categoria: 'Analgésicos',
        codigo_barra: '',
        lote: '',
        imagen_url: '',
        proveedor_id: '',
        fecha_vencimiento: '',
        requiere_receta: false,
      });
    }
    setError('');
  }, [initialData, visible]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.nombre.trim()) {
      setError('El nombre del producto es obligatorio');
      return;
    }
    if (!formData.precio || isNaN(parseFloat(formData.precio)) || parseFloat(formData.precio) < 0) {
      setError('El precio debe ser un número válido mayor o igual a 0');
      return;
    }
    if (formData.stock === '' || isNaN(parseInt(formData.stock, 10)) || parseInt(formData.stock, 10) < 0) {
      setError('El stock debe ser un número entero mayor o igual a 0');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSave({
        ...formData,
        precio: parseFloat(formData.precio),
        costo: formData.costo ? parseFloat(formData.costo) : 0,
        stock: parseInt(formData.stock, 10),
        stock_minimo: parseInt(formData.stock_minimo, 10) || 10,
        proveedor_id: formData.proveedor_id ? parseInt(formData.proveedor_id, 10) : null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Error al guardar el producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {initialData ? 'Editar Medicamento' : 'Nuevo Medicamento'}
            </Text>
            <IconButton
              icon="close"
              size={22}
              iconColor={COLORS.textSecondary}
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Cerrar formulario de medicamento"
            />
          </View>

          {error ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <TextInput
              label="Nombre del Producto *"
              value={formData.nombre}
              onChangeText={(val) => handleChange('nombre', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="Ej. Paracetamol 500mg"
            />

            <TextInput
              label="Descripción / Acción Terapéutica"
              value={formData.descripcion}
              onChangeText={(val) => handleChange('descripcion', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.dark}
              multiline
              numberOfLines={2}
              style={styles.input}
            />

            <TextInput
              label="URL de imagen del producto"
              value={formData.imagen_url}
              onChangeText={(val) => handleChange('imagen_url', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="https://..."
              autoCapitalize="none"
            />

            <View style={styles.row}>
              <TextInput
                label="Precio Venta (S/.) *"
                value={formData.precio}
                onChangeText={(val) => handleChange('precio', val)}
                keyboardType="numeric"
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="0.00"
              />
              <TextInput
                label="Costo Compra (S/.)"
                value={formData.costo}
                onChangeText={(val) => handleChange('costo', val)}
                keyboardType="numeric"
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="0.00"
              />
            </View>

            <View style={styles.row}>
              <TextInput
                label="Stock Inicial *"
                value={formData.stock}
                onChangeText={(val) => handleChange('stock', val)}
                keyboardType="numeric"
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="0"
              />
              <TextInput
                label="Stock Mínimo Alerta"
                value={formData.stock_minimo}
                onChangeText={(val) => handleChange('stock_minimo', val)}
                keyboardType="numeric"
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="10"
              />
            </View>

            <Text style={styles.sectionLabel}>Categoría Farmacéutica</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
              contentContainerStyle={styles.categoryScrollContent}
            >
              {CATEGORIES.map((cat) => {
                const isSelected = formData.categoria === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryChip,
                      isSelected && styles.categoryChipSelected,
                    ]}
                    onPress={() => handleChange('categoria', cat)}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel={`Categoría ${cat}`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        isSelected && styles.categoryChipTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.row}>
              <TextInput
                label="Código de Barras"
                value={formData.codigo_barra}
                onChangeText={(val) => handleChange('codigo_barra', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="7750..."
              />
              <TextInput
                label="Número de Lote"
                value={formData.lote}
                onChangeText={(val) => handleChange('lote', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="L-2025"
              />
            </View>

            <TextInput
              label="Fecha de Vencimiento (AAAA-MM-DD)"
              value={formData.fecha_vencimiento}
              onChangeText={(val) => handleChange('fecha_vencimiento', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="2027-12-31"
            />

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => handleChange('requiere_receta', !formData.requiere_receta)}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: formData.requiere_receta }}
            >
              <Checkbox
                status={formData.requiere_receta ? 'checked' : 'unchecked'}
                onPress={() => handleChange('requiere_receta', !formData.requiere_receta)}
                color={COLORS.primary}
              />
              <Text style={styles.checkboxLabel}>Requiere Receta Médica Obligatoria</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <Button
              mode="outlined"
              onPress={onClose}
              textColor={COLORS.textSecondary}
              style={styles.cancelBtn}
              contentStyle={styles.btnContent}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              loading={loading}
              disabled={loading}
              buttonColor={COLORS.primary}
              textColor={COLORS.surface}
              style={styles.saveBtn}
              contentStyle={styles.btnContent}
            >
              {initialData ? 'Actualizar' : 'Guardar'}
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '90%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  closeBtn: {
    margin: 0,
    width: 44,
    height: 44,
  },
  errorBanner: {
    backgroundColor: COLORS.errorLight,
    borderWidth: 1,
    borderColor: COLORS.error,
    padding: 12,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: BORDER_RADIUS.sm,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
    marginTop: 4,
  },
  categoryScroll: {
    marginBottom: 14,
  },
  categoryScrollContent: {
    alignItems: 'center',
  },
  categoryChip: {
    minHeight: 40,
    justifyContent: 'center',
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 14,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  categoryChipTextSelected: {
    color: COLORS.surface,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    marginTop: 4,
    marginBottom: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginLeft: 4,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    backgroundColor: COLORS.surface,
  },
  cancelBtn: {
    borderRadius: BORDER_RADIUS.md,
    borderColor: COLORS.cardBorder,
  },
  saveBtn: {
    borderRadius: BORDER_RADIUS.md,
    elevation: 0,
  },
  btnContent: {
    minHeight: 44,
    paddingHorizontal: 8,
  },
});
