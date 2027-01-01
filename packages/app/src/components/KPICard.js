import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Avatar } from 'react-native-paper';
import { COLORS } from '../constants';

export default function KPICard({
  title,
  value,
  subtitle,
  icon,
  color = COLORS.primary,
  onPress,
  style,
}) {
  const content = (
    <View style={[styles.card, style]}>
      <View style={styles.topRow}>
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <Text
            style={[styles.value, { color }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {value}
          </Text>
        </View>
        <View style={[styles.iconWrap, { backgroundColor: `${color}14` }]}>
          <Avatar.Icon
            size={40}
            icon={icon || 'chart-line'}
            style={styles.avatar}
            color={color}
          />
        </View>
      </View>
      {subtitle ? (
        <View style={styles.subRow}>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.78}
        onPress={onPress}
        style={styles.container}
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${value}`}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.container}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 160,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    lineHeight: 16,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 6,
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    backgroundColor: 'transparent',
  },
  subRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
});
