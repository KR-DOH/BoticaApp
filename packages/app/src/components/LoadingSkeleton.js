import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants';

/**
 * LoadingSkeleton — Placeholder plano para estados de carga.
 * Variantes:
 *  - 'card'  : Tarjetas rectangulares
 *  - 'list'  : Filas de lista
 *  - 'kpi'   : Tarjetas de métricas resumen
 *  - 'full'  : Indicador centrado en pantalla completa
 */
export default function LoadingSkeleton({ variant = 'full', count = 3 }) {
  const pulseAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (variant === 'full') return undefined;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 850,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.6,
          duration: 850,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [pulseAnim, variant]);

  if (variant === 'full') {
    return (
      <View style={styles.fullContainer} accessibilityRole="progressbar" accessibilityLabel="Cargando contenido">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const blockStyle = (extra) => [styles.skeletonBox, { opacity: pulseAnim }, extra];

  if (variant === 'card') {
    return (
      <View style={styles.cardContainer} accessibilityRole="progressbar" accessibilityLabel="Cargando tarjetas">
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={styles.cardSkeleton}>
            <View style={styles.cardHeader}>
              <Animated.View style={blockStyle(styles.cardAvatar)} />
              <View style={styles.flexCopy}>
                <Animated.View style={blockStyle(styles.lineLg)} />
                <Animated.View style={blockStyle(styles.lineSm)} />
              </View>
            </View>
            <Animated.View style={blockStyle(styles.bodyLineFull)} />
            <Animated.View style={blockStyle(styles.bodyLineShort)} />
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'list') {
    return (
      <View style={styles.listContainer} accessibilityRole="progressbar" accessibilityLabel="Cargando lista">
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={[styles.listItem, i === count - 1 && styles.lastListItem]}>
            <Animated.View style={blockStyle(styles.listIcon)} />
            <View style={styles.flexCopy}>
              <Animated.View style={blockStyle(styles.listLineMain)} />
              <Animated.View style={blockStyle(styles.listLineSub)} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'kpi') {
    return (
      <View style={styles.kpiContainer} accessibilityRole="progressbar" accessibilityLabel="Cargando indicadores">
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={styles.kpiSkeleton}>
            <Animated.View style={blockStyle(styles.kpiIcon)} />
            <Animated.View style={blockStyle(styles.kpiValue)} />
            <Animated.View style={blockStyle(styles.kpiLabel)} />
          </View>
        ))}
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  skeletonBox: {
    backgroundColor: COLORS.surfaceVariant,
  },
  flexCopy: {
    flex: 1,
    marginLeft: SPACING.md - 4,
  },
  cardContainer: {
    padding: SPACING.md,
  },
  cardSkeleton: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md - 2,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.sm + 2,
  },
  lineLg: {
    width: '68%',
    height: 14,
    borderRadius: BORDER_RADIUS.xs + 2,
  },
  lineSm: {
    width: '40%',
    height: 10,
    borderRadius: BORDER_RADIUS.xs + 2,
    marginTop: SPACING.sm,
  },
  bodyLineFull: {
    width: '100%',
    height: 12,
    borderRadius: BORDER_RADIUS.xs + 2,
    marginTop: SPACING.md,
  },
  bodyLineShort: {
    width: '58%',
    height: 12,
    borderRadius: BORDER_RADIUS.xs + 2,
    marginTop: SPACING.sm,
  },
  listContainer: {
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md - 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  lastListItem: {
    borderBottomWidth: 0,
  },
  listIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm + 2,
  },
  listLineMain: {
    width: '78%',
    height: 14,
    borderRadius: BORDER_RADIUS.xs + 2,
  },
  listLineSub: {
    width: '48%',
    height: 10,
    borderRadius: BORDER_RADIUS.xs + 2,
    marginTop: SPACING.xs + 2,
  },
  kpiContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md - 4,
    padding: SPACING.md,
  },
  kpiSkeleton: {
    flexGrow: 1,
    minWidth: 140,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  kpiIcon: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
  },
  kpiValue: {
    width: '62%',
    height: 20,
    borderRadius: BORDER_RADIUS.xs + 2,
    marginTop: SPACING.md - 4,
  },
  kpiLabel: {
    width: '45%',
    height: 11,
    borderRadius: BORDER_RADIUS.xs,
    marginTop: SPACING.sm,
  },
});
