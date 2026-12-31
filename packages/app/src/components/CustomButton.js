import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { COLORS } from '../constants';

export default function CustomButton({
  title,
  onPress,
  mode = 'contained',
  icon,
  loading = false,
  disabled = false,
  color = COLORS.primary,
  style,
  labelStyle,
}) {
  const isOutlined = mode === 'outlined';
  const isText = mode === 'text';

  return (
    <Button
      mode={mode}
      onPress={onPress}
      icon={icon}
      loading={loading}
      disabled={disabled}
      buttonColor={isOutlined || isText ? undefined : color}
      textColor={isOutlined || isText ? color : '#FFFFFF'}
      style={[
        styles.button,
        isOutlined && { borderColor: color, borderWidth: 1.5 },
        style,
      ]}
      labelStyle={[styles.label, labelStyle]}
      contentStyle={styles.content}
    >
      {title}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    elevation: 2,
    marginVertical: 6,
  },
  content: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});