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

export default function SupplierModal({ visible, onClose, onSave, initialData }) {
  const [formData, setFormData] = useState({
    nombre: '',
    ruc: '',
    contacto: '',
    telefono: '',
    email: '',
    direccion: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        nombre: initialData.nombre || '',
        ruc: initialData.ruc || '',
        contacto: initialData.contacto || '',
        telefono: initialData.telefono || '',
        email: initialData.email || '',
        direccion: initialData.direccion || '',
      });
    } else {
      setFormData({
        nombre: '',
        ruc: '',
        contacto: '',
        telefono: '',
        email: '',
        direccion: '',
      });
    }
    setError('');
  }, [initialData, visible]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.nombre.trim()) {
      setError('La razón social o nombre es obligatorio');
      return;
    }
    if (!formData.ruc.trim()) {
      setError('El RUC del proveedor es obligatorio');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSave(formData);
      onClose();
    } catch (err) {
      setError(err.message || 'Error al guardar el proveedor');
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
              {initialData ? 'Editar Proveedor' : 'Nuevo Proveedor Farmacéutico'}
            </Text>
            <IconButton
              icon="close"
              size={22}
              iconColor={COLORS.textSecondary}
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Cerrar formulario de proveedor"
            />
          </View>

          {error ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <TextInput
              label="Razón Social / Nombre del Laboratorio *"
              value={formData.nombre}
              onChangeText={(val) => handleChange('nombre', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.secondary}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="Ej. Laboratorios Bagó del Perú"
            />

            <TextInput
              label="RUC *"
              value={formData.ruc}
              onChangeText={(val) => handleChange('ruc', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.secondary}
              textColor={COLORS.dark}
              keyboardType="numeric"
              style={styles.input}
              placeholder="20100085612"
            />

            <TextInput
              label="Persona de Contacto / Representante"
              value={formData.contacto}
              onChangeText={(val) => handleChange('contacto', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.secondary}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="Lic. Roberto Morales"
            />

            <View style={styles.row}>
              <TextInput
                label="Teléfono"
                value={formData.telefono}
                onChangeText={(val) => handleChange('telefono', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.secondary}
                textColor={COLORS.dark}
                keyboardType="phone-pad"
                style={[styles.input, styles.halfInput]}
                placeholder="(01) 618-2000"
              />
              <TextInput
                label="Correo Electrónico"
                value={formData.email}
                onChangeText={(val) => handleChange('email', val)}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.secondary}
                textColor={COLORS.dark}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, styles.halfInput]}
                placeholder="ventas@proveedor.com"
              />
            </View>

            <TextInput
              label="Dirección Comercial / Almacén"
              value={formData.direccion}
              onChangeText={(val) => handleChange('direccion', val)}
              mode="outlined"
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.secondary}
              textColor={COLORS.dark}
              style={styles.input}
              placeholder="Av. Principal 456, Lima"
            />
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
              buttonColor={COLORS.secondary}
              textColor={COLORS.surface}
              style={styles.saveBtn}
              contentStyle={styles.btnContent}
            >
              {initialData ? 'Actualizar' : 'Guardar Proveedor'}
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
