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
import { COLORS } from '../constants';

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
    <Modal visible={visible} animationType="slide" transparent>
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
            <IconButton icon="close" size={24} onPress={onClose} />
          </View>

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <TextInput
              label="Nombre del Producto *"
              value={formData.nombre}
              onChangeText={(val) => handleChange('nombre', val)}
              mode="outlined"
              style={styles.input}
              placeholder="Ej. Paracetamol 500mg"
            />

            <TextInput
              label="Descripción / Acción Terapéutica"
              value={formData.descripcion}
              onChangeText={(val) => handleChange('descripcion', val)}
              mode="outlined"
              multiline
              numberOfLines={2}
              style={styles.input}
            />

            <TextInput
              label="URL de imagen del producto"
              value={formData.imagen_url}
              onChangeText={(val) => handleChange('imagen_url', val)}
              mode="outlined"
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
                style={[styles.input, styles.halfInput]}
                placeholder="0.00"
              />
              <TextInput
                label="Costo Compra (S/.)"
                value={formData.costo}
                onChangeText={(val) => handleChange('costo', val)}
                keyboardType="numeric"
                mode="outlined"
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
                style={[styles.input, styles.halfInput]}
                placeholder="0"
              />
              <TextInput
                label="Stock Mínimo Alerta"
                value={formData.stock_minimo}
                onChangeText={(val) => handleChange('stock_minimo', val)}
                keyboardType="numeric"
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="10"
              />
            </View>

            <Text style={styles.sectionLabel}>Categoría Farmacéutica</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    formData.categoria === cat && styles.categoryChipSelected,
                  ]}
                  onPress={() => handleChange('categoria', cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      formData.categoria === cat && styles.categoryChipTextSelected,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.row}>
              <TextInput
                label="Código de Barras"
                value={formData.codigo_barra}
                onChangeText={(val) => handleChange('codigo_barra', val)}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="7750..."
              />
              <TextInput
                label="Número de Lote"
                value={formData.lote}
                onChangeText={(val) => handleChange('lote', val)}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="L-2025"
              />
            </View>

            <TextInput
              label="Fecha de Vencimiento (AAAA-MM-DD)"
              value={formData.fecha_vencimiento}
              onChangeText={(val) => handleChange('fecha_vencimiento', val)}
              mode="outlined"
              style={styles.input}
              placeholder="2027-12-31"
            />

            <View style={styles.checkboxRow}>
              <Checkbox
                status={formData.requiere_receta ? 'checked' : 'unchecked'}
                onPress={() => handleChange('requiere_receta', !formData.requiere_receta)}
                color={COLORS.primary}
              />
              <Text style={styles.checkboxLabel}>Requiere Receta Médica Obligatoria</Text>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <Button mode="outlined" onPress={onClose} style={styles.cancelBtn}>
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              loading={loading}
              buttonColor={COLORS.primary}
              style={styles.saveBtn}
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  errorBanner: {
    backgroundColor: COLORS.errorLight,
    padding: 10,
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 8,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
    marginTop: 4,
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  categoryChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryChipTextSelected: {
    color: '#FFFFFF',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  checkboxLabel: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },
  cancelBtn: {
    marginRight: 10,
    borderRadius: 10,
  },
  saveBtn: {
    borderRadius: 10,
  },
});
