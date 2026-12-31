import React from 'react';
import { View, Text, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Heart, 
  Sparkles, 
  ShieldCheck,
  ArrowRight
} from 'lucide-react-native';
import { COLORS } from '../constants';

export default function Footer() {
  const handleSocialPress = (url) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <LinearGradient
      colors={['#0F172A', '#1E293B']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.footer}
    >
      <View style={styles.footerContainer}>
        {/* Main Grid */}
        <View style={styles.grid}>
          {/* Brand Info */}
          <View style={styles.brandCol}>
            <View style={styles.brandLogoRow}>
              <View style={styles.logoBadge}>
                <Sparkles size={20} color="#FFFFFF" strokeWidth={2.5} />
              </View>
              <Text style={styles.brandTitle}>Boticas San Juan</Text>
            </View>
            <Text style={styles.brandDesc}>
              Líderes en distribución farmacéutica, atención personalizada y salud preventiva. Comprometidos con la excelencia y el bienestar de cada paciente.
            </Text>
            <View style={styles.socialRow}>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => handleSocialPress('https://facebook.com')}
                activeOpacity={0.7}
              >
                <Heart size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => handleSocialPress('https://instagram.com')}
                activeOpacity={0.7}
              >
                <Sparkles size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => handleSocialPress('https://twitter.com')}
                activeOpacity={0.7}
              >
                <ShieldCheck size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Links / Services */}
          <View style={styles.col}>
            <Text style={styles.colTitle}>Nuestros Servicios</Text>
            <View style={styles.linkList}>
              <View style={styles.linkRow}>
                <ShieldCheck size={14} color="#10B981" strokeWidth={2.5} />
                <Text style={styles.linkText}>Medicamentos Certificados</Text>
              </View>
              <View style={styles.linkRow}>
                <ShieldCheck size={14} color="#10B981" strokeWidth={2.5} />
                <Text style={styles.linkText}>Delivery Farmacéutico 24/7</Text>
              </View>
              <View style={styles.linkRow}>
                <ShieldCheck size={14} color="#10B981" strokeWidth={2.5} />
                <Text style={styles.linkText}>Gestión de Recetas Médicas</Text>
              </View>
              <View style={styles.linkRow}>
                <ShieldCheck size={14} color="#10B981" strokeWidth={2.5} />
                <Text style={styles.linkText}>Control de Glucosa y Presión</Text>
              </View>
            </View>
          </View>

          {/* Contact Direct */}
          <View style={styles.col}>
            <Text style={styles.colTitle}>Contacto y Atención</Text>
            <View style={styles.contactList}>
              <View style={styles.contactItem}>
                <MapPin size={16} color="#38BDF8" strokeWidth={2.2} />
                <Text style={styles.contactText}>Av. Principal 123, Lima - Perú</Text>
              </View>
              <View style={styles.contactItem}>
                <Phone size={16} color="#38BDF8" strokeWidth={2.2} />
                <Text style={styles.contactText}>(01) 123-4567 / 987-654-321</Text>
              </View>
              <View style={styles.contactItem}>
                <Mail size={16} color="#38BDF8" strokeWidth={2.2} />
                <Text style={styles.contactText}>contacto@boticassanjuan.com</Text>
              </View>
              <View style={styles.contactItem}>
                <Clock size={16} color="#38BDF8" strokeWidth={2.2} />
                <Text style={styles.contactText}>Lunes a Domingo las 24 Horas</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Divider & Copyright */}
        <View style={styles.bottomBar}>
          <Text style={styles.copyrightText}>
            © 2025 Boticas San Juan S.A.C. Todos los derechos reservados.
          </Text>
          <View style={styles.creditsRow}>
            <Text style={styles.creditsText}>Diseñado con</Text>
            <Heart size={14} color="#EF4444" fill="#EF4444" />
            <Text style={styles.creditsText}>para cuidar tu salud</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingTop: 56,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
  },
  footerContainer: {
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 32,
    marginBottom: 44,
  },
  brandCol: {
    flex: 1,
    minWidth: 280,
    maxWidth: 380,
  },
  brandLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  brandDesc: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 22,
    marginBottom: 20,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  col: {
    flex: 1,
    minWidth: 240,
    maxWidth: 340,
  },
  colTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  linkList: {
    gap: 14,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  linkText: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '500',
  },
  contactList: {
    gap: 14,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactText: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '500',
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  copyrightText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  creditsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  creditsText: {
    fontSize: 12,
    color: '#94A3B8',
  },
});