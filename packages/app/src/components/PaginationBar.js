import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants';

export default function PaginationBar({
  page = 1,
  totalPages = 1,
  totalItems = 0,
  itemLabel = 'productos',
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.btn, !canPrev && styles.btnDisabled]}
        disabled={!canPrev}
        onPress={() => onPageChange(page - 1)}
        accessibilityRole="button"
        accessibilityLabel="Página anterior"
        accessibilityState={{ disabled: !canPrev }}
      >
        <Text style={[styles.btnText, !canPrev && styles.btnTextDisabled]}>Anterior</Text>
      </TouchableOpacity>

      <View style={styles.info}>
        <Text style={styles.pageText}>
          Página {page} de {Math.max(1, totalPages)}
        </Text>
        <Text style={styles.totalText}>
          {totalItems} {itemLabel}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.btn, !canNext && styles.btnDisabled]}
        disabled={!canNext}
        onPress={() => onPageChange(page + 1)}
        accessibilityRole="button"
        accessibilityLabel="Página siguiente"
        accessibilityState={{ disabled: !canNext }}
      >
        <Text style={[styles.btnText, !canNext && styles.btnTextDisabled]}>Siguiente</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btn: {
    minWidth: 96,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnDisabled: {
    backgroundColor: COLORS.surfaceVariant,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  btnTextDisabled: {
    color: COLORS.textMuted,
  },
  info: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  pageText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  totalText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
