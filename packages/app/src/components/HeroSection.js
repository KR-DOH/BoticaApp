import React from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Menu, LogIn, ShieldCheck, Truck, Clock, Award, Sparkles } from 'lucide-react-native';
import { COLORS } from '../constants';

const { width } = Dimensions.get('window');

export default function HeroSection({ onPress, onMenuPress, onCatalogPress, onAboutPress, onContactPress }) {
  const isLargeScreen = width > 900;
  
  return (
    <LinearGradient
      colors={['#007A4D', '#00A86B', '#007BFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      {/* Top Navigation Bar */}
      <View style={styles.navBar}>
        <View style={styles.brandContainer}>
          {onMenuPress && (
            <TouchableOpacity
              onPress={onMenuPress}
              style={styles.iconButton}
              activeOpacity={0.8}
            >
              <Menu size={22} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          )}
          <View style={styles.logoBadge}>
            <Sparkles size={18} color="#FFFFFF" strokeWidth={2.5} />
          </View>
          <View>
            <Text style={styles.navBrandText}>Boticas San Juan</Text>
            <Text style={styles.navBrandSub}>Farmacia & Salud Integral</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onPress}
          style={styles.loginHeaderBtn}
          activeOpacity={0.85}
        >
          <LogIn size={18} color={COLORS.primary} strokeWidth={2.5} />
          <Text style={styles.loginHeaderBtnText}>Ingresar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.publicLinks}>
        <TouchableOpacity onPress={onCatalogPress} style={styles.publicLink}>
          <Text style={styles.publicLinkText}>Catálogo</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onAboutPress} style={styles.publicLink}>
          <Text style={styles.publicLinkText}>Nosotros</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onContactPress} style={styles.publicLink}>
          <Text style={styles.publicLinkText}>Contacto</Text>
        </TouchableOpacity>
      </View>

      {/* Hero Body Content */}
      <View style={[styles.content, isLargeScreen && styles.contentLarge]}>
        <View style={styles.pillBadge}>
          <Sparkles size={14} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={styles.pillBadgeText}>CALIDAD SANITARIA Y SERVICIO PREMIUM</Text>
        </View>

        <Text style={[styles.title, isLargeScreen && styles.titleLarge]}>
          Cuidamos de tu Salud con Confianza y Rapidez
        </Text>
        
        <Text style={[styles.subtitle, isLargeScreen && styles.subtitleLarge]}>
          Medicamentos certificados, delivery express 24/7 y la mejor atención farmacéutica especializada para ti y tu familia.
        </Text>

        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.primaryCta}
            onPress={onPress}
            activeOpacity={0.9}
          >
            <LogIn size={20} color={COLORS.primary} strokeWidth={2.5} />
            <Text style={styles.primaryCtaText}>Acceder al Sistema</Text>
          </TouchableOpacity>
        </View>

        {/* Trust Badges */}
        <View style={styles.trustGrid}>
          <View style={styles.trustCard}>
            <View style={styles.trustIconWrap}>
              <ShieldCheck size={20} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View>
              <Text style={styles.trustTitle}>Certificación DIGEMID</Text>
              <Text style={styles.trustSubtitle}>100% Garantía de origen</Text>
            </View>
          </View>

          <View style={styles.trustCard}>
            <View style={styles.trustIconWrap}>
              <Truck size={20} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View>
              <Text style={styles.trustTitle}>Delivery Express</Text>
              <Text style={styles.trustSubtitle}>En menos de 45 minutos</Text>
            </View>
          </View>

          <View style={styles.trustCard}>
            <View style={styles.trustIconWrap}>
              <Clock size={20} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View>
              <Text style={styles.trustTitle}>Atención 24/7</Text>
              <Text style={styles.trustSubtitle}>Turnos y recetas activas</Text>
            </View>
          </View>

          <View style={styles.trustCard}>
            <View style={styles.trustIconWrap}>
              <Award size={20} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View>
              <Text style={styles.trustTitle}>Químicos Colegiados</Text>
              <Text style={styles.trustSubtitle}>Asesoría profesional</Text>
            </View>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 24 : 44,
    paddingBottom: 60,
    alignItems: 'center',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  navBar: {
    width: '100%',
    maxWidth: 1200,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 44,
  },
  publicLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: -28,
    marginBottom: 28,
  },
  publicLink: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  publicLinkText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  iconButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBrandText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  navBrandSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  loginHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  loginHeaderBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 960,
  },
  contentLarge: {
    maxWidth: 1040,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  pillBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 42,
    letterSpacing: -0.5,
  },
  titleLarge: {
    fontSize: 50,
    lineHeight: 58,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.92)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 26,
    maxWidth: 720,
  },
  subtitleLarge: {
    fontSize: 19,
    lineHeight: 30,
  },
  ctaRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 44,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 32,
    borderRadius: 30,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  primaryCtaText: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  trustGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  trustCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    minWidth: 200,
  },
  trustIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trustTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  trustSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
    fontWeight: '500',
  },
});