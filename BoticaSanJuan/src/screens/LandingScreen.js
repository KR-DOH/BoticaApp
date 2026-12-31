import React from 'react';
import { View, StyleSheet, ScrollView, Text, Dimensions } from 'react-native';
import { Card, Button, Avatar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants';

const { width, height } = Dimensions.get('window');

export default function LandingScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      {/* Hero Section */}
      <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.hero}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Boticas San Juan</Text>
          <Text style={styles.heroSubtitle}>Tu salud, nuestra prioridad</Text>
          <Text style={styles.heroDescription}>
            Farmacia moderna con servicio de calidad, delivery rápido y atención personalizada.
          </Text>
          <Button mode="contained" onPress={() => navigation.navigate('Login')} style={styles.heroButton}>
            Ingresar a la App
          </Button>
        </View>
      </LinearGradient>

      {/* Services Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Nuestros Servicios</Text>
        <View style={styles.servicesGrid}>
          <Card style={styles.serviceCard}>
            <Card.Content style={styles.serviceContent}>
              <Avatar.Icon size={50} icon="truck-delivery" style={styles.serviceIcon} />
              <Text style={styles.serviceTitle}>Delivery 24/7</Text>
              <Text style={styles.serviceDesc}>Entrega rápida a domicilio</Text>
            </Card.Content>
          </Card>
          <Card style={styles.serviceCard}>
            <Card.Content style={styles.serviceContent}>
              <Avatar.Icon size={50} icon="stethoscope" style={styles.serviceIcon} />
              <Text style={styles.serviceTitle}>Consulta Farmacéutica</Text>
              <Text style={styles.serviceDesc}>Asesoría profesional</Text>
            </Card.Content>
          </Card>
          <Card style={styles.serviceCard}>
            <Card.Content style={styles.serviceContent}>
              <Avatar.Icon size={50} icon="pill" style={styles.serviceIcon} />
              <Text style={styles.serviceTitle}>Medicamentos</Text>
              <Text style={styles.serviceDesc}>Amplia variedad disponible</Text>
            </Card.Content>
          </Card>
          <Card style={styles.serviceCard}>
            <Card.Content style={styles.serviceContent}>
              <Avatar.Icon size={50} icon="test-tube" style={styles.serviceIcon} />
              <Text style={styles.serviceTitle}>Análisis Clínicos</Text>
              <Text style={styles.serviceDesc}>Exámenes de laboratorio</Text>
            </Card.Content>
          </Card>
        </View>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre Nosotros</Text>
        <Card style={styles.aboutCard}>
          <Card.Content>
            <Text style={styles.aboutText}>
              Boticas San Juan es una cadena de farmacias comprometida con la salud y bienestar de nuestra comunidad.
              Ofrecemos productos de calidad, servicio personalizado y tecnología moderna para facilitar tu experiencia.
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Contact Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contáctanos</Text>
        <Card style={styles.contactCard}>
          <Card.Content>
            <Text style={styles.contactText}>📍 Dirección: Calle Principal 123, Ciudad</Text>
            <Text style={styles.contactText}>📞 Teléfono: (01) 123-4567</Text>
            <Text style={styles.contactText}>📧 Email: info@boticassanjuangp.com</Text>
            <Text style={styles.contactText}>🕒 Horario: Lunes a Domingo 8:00 AM - 10:00 PM</Text>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  hero: {
    height: height * 0.6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  heroContent: {
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
    marginBottom: 15,
  },
  heroDescription: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  heroButton: {
    backgroundColor: 'white',
    borderRadius: 25,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 20,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: (width - 50) / 2,
    marginBottom: 15,
    elevation: 3,
  },
  serviceContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  serviceIcon: {
    backgroundColor: COLORS.primary,
    marginBottom: 10,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  serviceDesc: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
  aboutCard: {
    elevation: 3,
  },
  aboutText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  contactCard: {
    elevation: 3,
  },
  contactText: {
    fontSize: 16,
    marginBottom: 10,
  },
});