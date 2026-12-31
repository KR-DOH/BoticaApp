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
import { COLORS } from '../constants';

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
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {initialData ? 'Editar Receta Médica' : 'Registrar Nueva Receta'}
            </Text>
            <IconButton icon="close" size={24} onPress={onClose} />
          </View>

          {error ? (
            <View style={styles.errorBanner}>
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
                style={[styles.input, styles.halfInput]}
                placeholder="Ej. Juan Pérez"
              />
              <TextInput
                label="DNI Paciente"
                value={formData.paciente_documento}
                onChangeText={(val) => handleChange('paciente_documento', val)}
                mode="outlined"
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
                style={[styles.input, styles.halfInput]}
                placeholder="Dr. Carlos Sánchez"
              />
              <TextInput
                label="Colegiatura (CMP/COP)"
                value={formData.colegiatura_medico}
                onChangeText={(val) => handleChange('colegiatura_medico', val)}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="CMP 45129"
              />
            </View>

            <TextInput
              label="Diagnóstico Médico"
              value={formData.diagnostico}
              onChangeText={(val) => handleChange('diagnostico', val)}
              mode="outlined"
              style={styles.input}
              placeholder="Ej. Faringoamigdalitis aguda"
            />

            <TextInput
              label="Prescripción y Posología (Medicamentos, dosis y días) *"
              value={formData.detalles}
              onChangeText={(val) => handleChange('detalles', val)}
              mode="outlined"
              multiline
              numberOfLines={4}
              style={styles.input}
              placeholder="1. Amoxicilina 500mg: 1 cap cada 8h por 7 días&#10;2. Paracetamol 500mg: 1 tab cada 8h condicional"
            />

            <View style={styles.row}>
              <TextInput
                label="Fecha de Emisión"
                value={formData.fecha_emision}
                onChangeText={(val) => handleChange('fecha_emision', val)}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="AAAA-MM-DD"
              />
              <TextInput
                label="Fecha Vencimiento"
                value={formData.fecha_vencimiento}
                onChangeText={(val) => handleChange('fecha_vencimiento', val)}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="AAAA-MM-DD"
              />
            </View>
          </ScrollView>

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
