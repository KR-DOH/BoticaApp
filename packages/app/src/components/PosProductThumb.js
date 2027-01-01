import React, { useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Pill } from 'lucide-react-native';
import { COLORS } from '../constants';

export default function PosProductThumb({ uri, size = 44, style }) {
  const [failed, setFailed] = useState(false);
  const validUri = uri && !failed;

  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius: 8 },
        style,
      ]}
    >
      {validUri ? (
        <Image
          source={{ uri }}
          style={{ width: size - 4, height: size - 4 }}
          resizeMode="contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <Pill size={Math.round(size * 0.48)} color={COLORS.primary} strokeWidth={2} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
});
