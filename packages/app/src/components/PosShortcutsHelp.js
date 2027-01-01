import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Button, IconButton } from 'react-native-paper';
import { Keyboard, ChevronDown, ChevronUp } from 'lucide-react-native';
import { COLORS } from '../constants';

const SHORTCUTS = [
  { key: 'F1', desc: 'Abrir o cerrar esta ayuda de atajos' },
  { key: 'F2 / /', desc: 'Enfocar buscador de medicamentos o código de barras' },
  { key: '↑ / ↓', desc: 'Navegar resultados del buscador o líneas del carrito' },
  { key: 'Enter', desc: 'Agregar medicamento seleccionado o código exacto' },
  { key: 'Esc', desc: 'Cerrar resultados / limpiar búsqueda / cerrar ayuda' },
  { key: '+ / - (← / →)', desc: 'Aumentar o disminuir cantidad de la línea seleccionada' },
  { key: 'F3', desc: 'Cambiar unidad de venta (UNIDAD / BLISTER / CAJA)' },
  { key: 'F4', desc: 'Editar precio unitario de la línea seleccionada' },
  { key: 'Supr', desc: 'Quitar línea seleccionada del carrito' },
  { key: 'F6', desc: 'Cambiar comprobante (Boleta / Factura / Nota de Venta)' },
  { key: 'F7', desc: 'Cambiar método de pago' },
  { key: 'F8', desc: 'Enfocar campo de descuento' },
  { key: 'F9', desc: 'Enfocar monto recibido' },
  { key: 'F10 / Ctrl+Enter', desc: 'Completar venta y emitir comprobante' },
];

const COMPACT_HINTS = [
  { key: 'F1', label: 'Ayuda' },
  { key: 'F2', label: 'Buscar' },
  { key: 'F3', label: 'Unidad' },
  { key: 'F4', label: 'Precio' },
  { key: 'F6', label: 'SUNAT' },
  { key: 'F7', label: 'Pago' },
  { key: 'F10', label: 'Cobrar' },
];

export default function PosShortcutsHelp({ visible, onClose, onOpen }) {
  const [collapsed, setCollapsed] = useState(false);

  if (Platform.OS !== 'web') return null;

  return (
    <>
      <View style={styles.bar}>
        <TouchableOpacity
          style={styles.barHeader}
          onPress={() => setCollapsed((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel="Mostrar u ocultar atajos de teclado"
        >
          <View style={styles.barTitleWrap}>
            <Keyboard size={15} color={COLORS.primaryDark} strokeWidth={2.2} />
            <Text style={styles.barTitle}>Atajos rápidos POS</Text>
          </View>
          <View style={styles.barActions}>
            <TouchableOpacity
              onPress={onOpen}
              style={styles.helpBtn}
              accessibilityRole="button"
              accessibilityLabel="Ver todos los atajos de teclado"
            >
              <Text style={styles.helpBtnText}>Ver todos (F1)</Text>
            </TouchableOpacity>
            {collapsed ? (
              <ChevronDown size={16} color={COLORS.textSecondary} />
            ) : (
              <ChevronUp size={16} color={COLORS.textSecondary} />
            )}
          </View>
        </TouchableOpacity>

        {!collapsed && (
          <View style={styles.chipsRow}>
            {COMPACT_HINTS.map((item) => (
              <View key={item.key} style={styles.chip}>
                <Text style={styles.chipKey}>{item.key}</Text>
                <Text style={styles.chipLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <Modal visible={visible} animationType="fade" transparent>
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.barTitleWrap}>
                <Keyboard size={20} color={COLORS.primary} strokeWidth={2.2} />
                <Text style={styles.modalTitle}>Atajos de Teclado del POS</Text>
              </View>
              <IconButton
                icon="close"
                size={20}
                onPress={onClose}
                accessibilityLabel="Cerrar ayuda de atajos"
              />
            </View>

            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
              {SHORTCUTS.map((s) => (
                <View key={s.key} style={styles.row}>
                  <View style={styles.kbd}>
                    <Text style={styles.kbdText}>{s.key}</Text>
                  </View>
                  <Text style={styles.desc}>{s.desc}</Text>
                </View>
              ))}
            </ScrollView>

            <Button
              mode="contained"
              onPress={onClose}
              buttonColor={COLORS.primary}
              style={styles.closeBtn}
            >
              Entendido
            </Button>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  barHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 30,
  },
  barTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  barActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  helpBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: COLORS.primaryLight,
  },
  helpBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  chipKey: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  chipLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '85%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  list: {
    maxHeight: 380,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceVariant,
    gap: 12,
  },
  kbd: {
    minWidth: 118,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  kbdText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  desc: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  closeBtn: {
    marginTop: 14,
    borderRadius: 10,
  },
});
