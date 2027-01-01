import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TextInput, Button, IconButton } from 'react-native-paper';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants';

export default function RecipeModal({ visible, onClose, onSave, initialData }) {
  const [formData, setFormData] = useState({
    paciente_nombre: '',
    paciente_documento: '',
    medico: '',
    colegiatura_medico: '',
    diagnostico: '',
    detalles: '',
    fecha_emision: new Date().toISOString().split('T')[0],
    fecha_vencimiento: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        paciente_nombre: initialData.paciente_nombre || '',
        paciente_documento: initialData.paciente_documento || '',
        medico: initialData.medico || '',
        colegiatura_medico: initialData.colegiatura_medico || '',
        diagnostico: initialData.diagnostico || '',
        detalles: initialData.detalles || '',
        fecha_emision: initialData.fecha_emision || new Date().toISOString().split('T')[0],
        fecha_vencimiento: initialData.fecha_vencimiento || '',
      });
    } else {
      setFormData({
        paciente_nombre: '',
        paciente_documento: '',
        medico: '',
        colegiatura_medico: '',
        diagnostico: '',
        detalles: '',
        fecha_emision: new Date().toISOString().split('T')[0],
        fecha_vencimiento: '',
      });
    }
    setError('');
  }, [initialData, visible]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.paciente_nombre.trim()) {
      setError('El nombre del paciente es obligatorio');
      return;
    }
    if (!formData.medico.trim()) {
      setError('El nombre del médico tratante es obligatorio');
      return;
    }
    if (!formData.detalles.trim()) {
      setError('La prescripción y posología son obligatorias');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSave(formData);
      onClose();
    } catch (err) {
      setError(err.message || 'Error al guardar la receta médica');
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
          <View style={styles.header}>
            <Text style={styles.title}>
              {initialData ? 'Editar Receta Médica' : 'Registrar Nueva Receta'}
            </Text>
            <IconButton
              icon="close"
              size={22}
              iconColor={COLORS.textSecondary}
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Cerrar formulario de receta"
            />
          </View>

          {error ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <View style={styles.row}>
              <TextInput
                label="Nombre del Paciente *"
                value={formData.paciente_nombre}
                onChangeText={(val) => handleChange('paciente_nombre', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.purple}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="Ej. Juan Pérez"
              />
              <TextInput
                label="DNI Paciente"
                value={formData.paciente_documento}
                onChangeText={(val) => handleChange('paciente_documento', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.purple}
                textColor={COLORS.dark}
                keyboardType="numeric"
                style={[styles.input, styles.halfInput]}
                placeholder="45892147"
              />
            </View>

            <View style={styles.row}>
              <TextInput
                label="Médico Tratante *"
                value={formData.medico}
                onChangeText={(val) => handleChange('medico', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.purple}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="Dr. Carlos Sánchez"
              />
              <TextInput
                label="Colegiatura (CMP/COP)"
                value={formData.colegiatura_medico}
                onChangeText={(val) => handleChange('colegiatura_medico', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.purple}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="CMP 45129"
              />
            </View>

            <TextInput
              label="Diagnóstico Médico"
              value={formData.diagnostico}
              onChangeText={(val) => handleChange('diagnostico', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.purple}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="Ej. Faringoamigdalitis aguda"
            />

            <TextInput
              label="Prescripción y Posología (Medicamentos, dosis y días) *"
              value={formData.detalles}
              onChangeText={(val) => handleChange('detalles', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.purple}
              textColor={COLORS.dark}
              multiline
              numberOfLines={4}
              style={styles.input}
              placeholder={'1. Amoxicilina 500mg: 1 cap cada 8h por 7 días\n2. Paracetamol 500mg: 1 tab cada 8h condicional'}
            />

            <View style={styles.row}>
              <TextInput
                label="Fecha de Emisión"
                value={formData.fecha_emision}
                onChangeText={(val) => handleChange('fecha_emision', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.purple}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="AAAA-MM-DD"
              />
              <TextInput
                label="Fecha Vencimiento"
                value={formData.fecha_vencimiento}
                onChangeText={(val) => handleChange('fecha_vencimiento', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.purple}
                textColor={COLORS.dark}
                style={[styles.input, styles.halfInput]}
                placeholder="AAAA-MM-DD"
              />
            </View>
          </ScrollView>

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
              buttonColor={COLORS.purple}
              textColor={COLORS.surface}
              style={styles.saveBtn}
              contentStyle={styles.btnContent}
            >
              {initialData ? 'Actualizar' : 'Guardar Receta'}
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
