import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Text, Animated, Dimensions, TouchableOpacity } from 'react-native';
import { Card } from 'react-native-paper';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Award, 
  Users, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  HeartPulse
} from 'lucide-react-native';
import HeroSection from '../components/HeroSection';
import ServiceCard from '../components/ServiceCard';
import FeaturedProducts from '../components/FeaturedProducts';
import Testimonials from '../components/Testimonials';
import Footer from '../components/Footer';
import { COLORS } from '../constants';

export default function LandingScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.ScrollView 
      style={[styles.container, { opacity: fadeAnim }]} 
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Section */}
      <HeroSection
        onPress={() => navigation.navigate('Login')}
        onMenuPress={() => navigation.openDrawer ? navigation.openDrawer() : null}
        onCatalogPress={() => navigation.navigate('PublicCatalog')}
        onAboutPress={() => navigation.navigate('About')}
        onContactPress={() => navigation.navigate('Contact')}
      />

      {/* Services Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTag}>
            <HeartPulse size={14} color={COLORS.primary} strokeWidth={2.5} />
            <Text style={styles.sectionTagText}>SERVICIOS INTEGRALES</Text>
          </View>
          <Text style={styles.sectionTitle}>Nuestros Servicios de Salud</Text>
          <Text style={styles.sectionSubtitle}>
            Comprometidos con el bienestar integral y la atención de calidad para ti y tu familia
          </Text>
        </View>

        <View style={styles.servicesGrid}>
          <ServiceCard
            icon="truck-delivery"
            title="Delivery 24/7"
            description="Entregas rápidas y seguras hasta la puerta de tu hogar con seguimiento en vivo."
            badge="Express"
            onPress={() => navigation.navigate('Sales')}
          />
          <ServiceCard
            icon="stethoscope"
            title="Atención Farmacéutica"
            description="Asesoría personalizada por profesionales químicos farmacéuticos colegiados."
            badge="Especializada"
            onPress={() => navigation.navigate('Recipes')}
          />
          <ServiceCard
            icon="pill"
            title="Medicamentos Certificados"
            description="Catálogo completo de fármacos genéricos y de marca con garantía sanitaria."
            badge="DIGEMID"
            onPress={() => navigation.navigate('Products')}
          />
          <ServiceCard
            icon="flask"
            title="Control y Prevención"
            description="Toma de presión, control de glucosa y seguimiento continuo de recetas médicas."
            badge="Prevención"
            onPress={() => navigation.navigate('Recipes')}
          />
        </View>
      </View>

      {/* Featured Products Section */}
      <FeaturedProducts onProductPress={() => navigation.navigate('PublicCatalog')} />

      {/* Testimonials Section */}
      <Testimonials />

      {/* About Section */}
      <View style={styles.aboutSection}>
        <View style={styles.aboutContainer}>
          <Card style={styles.aboutCard}>
            <Card.Content style={styles.aboutContent}>
              <View style={styles.aboutIconContainer}>
                <Building2 size={32} color={COLORS.primary} strokeWidth={2.2} />
              </View>

              <View style={styles.sectionTag}>
                <Sparkles size={14} color={COLORS.primary} strokeWidth={2.5} />
                <Text style={styles.sectionTagText}>TRAYECTORIA Y COMPROMISO</Text>
              </View>

              <Text style={styles.aboutTitle}>Calidad, Vocación y Vanguardia Tecnológica</Text>
              
              <Text style={styles.aboutText}>
                Boticas San Juan es una red farmacéutica moderna con más de 10 años de liderazgo continuo en el cuidado de la salud familiar. Brindamos acceso a medicamentos de alta calidad a precios justos, atención humanizada y una avanzada plataforma digital para el despacho de recetas, trazabilidad de lotes y ventas en línea.
              </Text>

              {/* Verified Metrics */}
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <View style={styles.statIconWrap}>
                    <Award size={20} color={COLORS.primary} strokeWidth={2.5} />
                  </View>
                  <Text style={styles.statNumber}>10+ Años</Text>
                  <Text style={styles.statLabel}>De Trayectoria</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <View style={styles.statIconWrap}>
                    <Users size={20} color="#007BFF" strokeWidth={2.5} />
                  </View>
                  <Text style={[styles.statNumber, { color: '#007BFF' }]}>50,000+</Text>
                  <Text style={styles.statLabel}>Pacientes Atendidos</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <View style={styles.statIconWrap}>
                    <CheckCircle2 size={20} color="#10B981" strokeWidth={2.5} />
                  </View>
                  <Text style={[styles.statNumber, { color: '#10B981' }]}>100%</Text>
                  <Text style={styles.statLabel}>Garantía Sanitaria</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>
      </View>

      {/* Contact Section */}
      <View style={styles.contactSection}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTag}>
            <Phone size={14} color={COLORS.primary} strokeWidth={2.5} />
            <Text style={styles.sectionTagText}>CANALES DE ATENCIÓN</Text>
          </View>
          <Text style={styles.sectionTitle}>Estamos a tu Disposición 24/7</Text>
          <Text style={styles.sectionSubtitle}>
            Comunícate con nuestro equipo farmacéutico a través de cualquiera de nuestros puntos de contacto
          </Text>
        </View>

        <View style={styles.contactContainer}>
          <View style={styles.contactGrid}>
            <Card style={styles.contactCard}>
              <Card.Content style={styles.contactCardContent}>
                <View style={styles.contactIconWrapper}>
                  <MapPin size={24} color={COLORS.primary} strokeWidth={2.2} />
                </View>
                <Text style={styles.contactLabel}>Sede Principal</Text>
                <Text style={styles.contactValue}>Av. Principal 123</Text>
                <Text style={styles.contactSub}>Lima, Perú - Zona Central</Text>
              </Card.Content>
            </Card>

            <Card style={styles.contactCard}>
              <Card.Content style={styles.contactCardContent}>
                <View style={[styles.contactIconWrapper, { backgroundColor: '#E3F2FD' }]}>
                  <Phone size={24} color="#007BFF" strokeWidth={2.2} />
                </View>
                <Text style={[styles.contactLabel, { color: '#007BFF' }]}>Central Telefónica</Text>
                <Text style={styles.contactValue}>(01) 123-4567</Text>
                <Text style={styles.contactSub}>Móvil: 987-654-321</Text>
              </Card.Content>
            </Card>

            <Card style={styles.contactCard}>
              <Card.Content style={styles.contactCardContent}>
                <View style={[styles.contactIconWrapper, { backgroundColor: '#FEF3C7' }]}>
                  <Mail size={24} color="#D97706" strokeWidth={2.2} />
                </View>
                <Text style={[styles.contactLabel, { color: '#D97706' }]}>Correo Electrónico</Text>
                <Text style={styles.contactValue}>contacto@boticassanjuan.com</Text>
                <Text style={styles.contactSub}>Respuesta en menos de 1 hora</Text>
              </Card.Content>
            </Card>

            <Card style={styles.contactCard}>
              <Card.Content style={styles.contactCardContent}>
                <View style={[styles.contactIconWrapper, { backgroundColor: '#EDE9FE' }]}>
                  <Clock size={24} color="#8B5CF6" strokeWidth={2.2} />
                </View>
                <Text style={[styles.contactLabel, { color: '#8B5CF6' }]}>Horario de Atención</Text>
                <Text style={styles.contactValue}>24 Horas / 7 Días</Text>
                <Text style={styles.contactSub}>Turnos rotativos permanentes</Text>
              </Card.Content>
            </Card>
          </View>
        </View>
      </View>

      {/* Footer */}
      <Footer />
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 48,
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: 36,
    maxWidth: 720,
    alignSelf: 'center',
  },
  sectionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 12,
  },
  sectionTagText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'stretch',
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  aboutSection: {
    paddingHorizontal: 20,
    paddingVertical: 56,
    backgroundColor: '#F1F5F9',
  },
  aboutContainer: {
    maxWidth: 900,
    alignSelf: 'center',
    width: '100%',
  },
  aboutCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  aboutContent: {
    padding: 36,
    alignItems: 'center',
  },
  aboutIconContainer: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  aboutTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 14,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 25,
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginBottom: 32,
    maxWidth: 750,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 16,
  },
  statItem: {
    alignItems: 'center',
    minWidth: 120,
  },
  statIconWrap: {
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#E2E8F0',
  },
  contactSection: {
    paddingHorizontal: 20,
    paddingVertical: 56,
    backgroundColor: '#FFFFFF',
  },
  contactContainer: {
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
  },
  contactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
  },
  contactCard: {
    width: '100%',
    maxWidth: 250,
    minWidth: 220,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  contactCardContent: {
    padding: 24,
    alignItems: 'center',
  },
  contactIconWrapper: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  contactLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  contactValue: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    color: COLORS.text,
    marginBottom: 4,
  },
  contactSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});