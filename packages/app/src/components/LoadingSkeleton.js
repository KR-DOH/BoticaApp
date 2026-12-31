import React from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { COLORS } from '../constants';

/**
 * LoadingSkeleton — Animated placeholder for loading states.
 * Use variant prop for different layouts:
 *  - 'card'  : A rectangular card placeholder
 *  - 'list'  : Multiple line placeholders (like a list)
 *  - 'kpi'   : Small KPI card placeholder
 *  - 'full'  : Full screen centered spinner
 */
export default function LoadingSkeleton({ variant = 'full', count = 3 }) {
  if (variant === 'full') {
    return (
      <View style={styles.fullContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (variant === 'card') {
    return (
      <View style={styles.cardContainer}>
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={styles.cardSkeleton}>
            <View style={styles.cardHeader}>
              <View style={[styles.skeletonBox, { width: 48, height: 48, borderRadius: 12 }]} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={[styles.skeletonBox, { width: '70%', height: 14, borderRadius: 6 }]} />
                <View style={[styles.skeletonBox, { width: '40%', height: 10, borderRadius: 6, marginTop: 8 }]} />
              </View>
            </View>
            <View style={[styles.skeletonBox, { width: '100%', height: 12, borderRadius: 6, marginTop: 16 }]} />
            <View style={[styles.skeletonBox, { width: '60%', height: 12, borderRadius: 6, marginTop: 8 }]} />
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'list') {
    return (
      <View style={styles.listContainer}>
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={styles.listItem}>
            <View style={[styles.skeletonBox, { width: 40, height: 40, borderRadius: 10 }]} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={[styles.skeletonBox, { width: '80%', height: 14, borderRadius: 6 }]} />
              <View style={[styles.skeletonBox, { width: '50%', height: 10, borderRadius: 6, marginTop: 6 }]} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'kpi') {
    return (
      <View style={styles.kpiContainer}>
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={styles.kpiSkeleton}>
            <View style={[styles.skeletonBox, { width: 32, height: 32, borderRadius: 8 }]} />
            <View style={[styles.skeletonBox, { width: '60%', height: 18, borderRadius: 6, marginTop: 10 }]} />
            <View style={[styles.skeletonBox, { width: '40%', height: 10, borderRadius: 4, marginTop: 6 }]} />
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
  },
  skeletonBox: {
    backgroundColor: '#E8ECF0',
  },
  cardContainer: {
    padding: 16,
  },
  cardSkeleton: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listContainer: {
    padding: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  kpiContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  kpiSkeleton: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
});
