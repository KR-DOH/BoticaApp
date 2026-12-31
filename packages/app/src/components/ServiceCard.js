import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from 'react-native-paper';
import { 
  Truck, 
  Stethoscope, 
  Pill, 
  Activity, 
  ShieldCheck, 
  HeartPulse, 
  Clock, 
  FlaskConical 
} from 'lucide-react-native';
import { COLORS } from '../constants';

const ICON_MAP = {
  'truck-delivery': Truck,
  'truck': Truck,
  'stethoscope': Stethoscope,
  'pill': Pill,
  'flask': FlaskConical,
  'activity': Activity,
  'shield-check': ShieldCheck,
  'clock': Clock,
};

export default function ServiceCard({ icon, title, description, onPress, badge }) {
  const IconComponent = ICON_MAP[icon] || HeartPulse;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.touchable}
    >
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
          <View style={styles.iconContainer}>
            <IconComponent size={28} color={COLORS.primary} strokeWidth={2.2} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    width: '45%',
    minWidth: 240,
    maxWidth: 280,
    marginVertical: 10,
    marginHorizontal: 10,
  },
  card: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minHeight: 210,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
