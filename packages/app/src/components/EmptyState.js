import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Avatar, Button } from 'react-native-paper';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../constants';

export default function EmptyState({
  icon = 'package-variant',
  title = 'No hay datos disponibles',
  description = 'No se encontraron registros para mostrar en esta sección.',
  buttonText,
  onButtonPress,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Avatar.Icon
          size={48}
          icon={icon}
          style={styles.avatar}
          color={COLORS.primary}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {buttonText && onButtonPress && (
        <Button
          mode="contained"
          onPress={onButtonPress}
          buttonColor={COLORS.primary}
          textColor={COLORS.surface}
          style={styles.button}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
        >
          {buttonText}
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatar: {
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 360,
  },
  button: {
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.lg,
    elevation: 0,
  },
  btnContent: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
  },
  btnLabel: {
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    letterSpacing: 0,
  },
});
