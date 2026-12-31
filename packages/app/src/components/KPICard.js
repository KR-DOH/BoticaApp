import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Avatar } from 'react-native-paper';
import { COLORS } from '../constants';

export default function KPICard({
  title,
  value,
  subtitle,
  icon,
  color = COLORS.primary,
  onPress,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={!onPress}
      style={styles.container}
    >
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.textContainer}>
              <Text style={styles.title}>{title}</Text>
              <Text style={[styles.value, { color }]}>{value}</Text>
            </View>
            <Avatar.Icon
              size={48}
              icon={icon || 'chart-line'}
              style={[styles.avatar, { backgroundColor: `${color}15` }]}
              color={color}
            />
          </View>
          {subtitle && (
            <View style={styles.subRow}>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
          )}
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 150,
    margin: 6,
  },
  card: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  content: {
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
  },
  avatar: {
    borderRadius: 12,
  },
  subRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
