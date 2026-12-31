import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from 'react-native-paper';
import { Star, Quote, CheckCircle2, User } from 'lucide-react-native';
import { COLORS } from '../constants';

const TESTIMONIALS = [
  {
    id: '1',
    name: 'María González',
    role: 'Cliente Frecuente',
    text: 'Excelente servicio y atención personalizada. Me orientaron con la receta de mi madre y el pedido llegó en menos de media hora.',
    rating: 5,
    avatarBg: '#E8F8F2',
    avatarColor: '#00A86B',
  },
  {
    id: '2',
    name: 'Carlos Rodríguez',
    role: 'Paciente Crónico',
    text: 'El delivery 24/7 me ha salvado en emergencias nocturnas. Los precios son accesibles y los medicamentos siempre vienen con sello de seguridad.',
    rating: 5,
    avatarBg: '#E3F2FD',
    avatarColor: '#007BFF',
  },
  {
    id: '3',
    name: 'Dra. Ana López',
    role: 'Médico General',
    text: 'Como médico, recomiendo Boticas San Juan a mis pacientes. Tienen un inventario actualizado y químicos farmacéuticos muy calificados.',
    rating: 5,
    avatarBg: '#FEF3C7',
    avatarColor: '#D97706',
  },
];

export default function Testimonials() {
  return (
    <View style={styles.section}>
      <View style={styles.headerContainer}>
        <Text style={styles.sectionTitle}>Lo que dicen nuestros clientes</Text>
        <Text style={styles.sectionSubtitle}>
          La confianza de miles de familias respalda nuestro compromiso diario con la salud
        </Text>
      </View>

      <View style={styles.testimonialsGrid}>
        {TESTIMONIALS.map((item) => (
          <View key={item.id} style={styles.cardContainer}>
            <Card style={styles.testimonialCard}>
              <Card.Content style={styles.testimonialContent}>
                {/* Header with quote & stars */}
                <View style={styles.topRow}>
                  <View style={styles.quoteIconWrap}>
                    <Quote size={20} color={COLORS.primary} strokeWidth={2.5} />
                  </View>
                  <View style={styles.starsRow}>
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} size={16} color="#F59E0B" fill="#F59E0B" />
                    ))}
                  </View>
                </View>

                {/* Testimonial Quote */}
                <Text style={styles.testimonialText}>
                  "{item.text}"
                </Text>

                {/* Author Info */}
                <View style={styles.authorRow}>
                  <View style={[styles.avatar, { backgroundColor: item.avatarBg }]}>
                    <Text style={[styles.avatarLetter, { color: item.avatarColor }]}>
                      {item.name.charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.authorDetails}>
                    <View style={styles.nameWithBadge}>
                      <Text style={styles.testimonialName}>{item.name}</Text>
                      <CheckCircle2 size={14} color="#10B981" strokeWidth={2.5} />
                    </View>
                    <Text style={styles.testimonialRole}>{item.role}</Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingVertical: 50,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 36,
    maxWidth: 800,
    alignSelf: 'center',
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 600,
  },
  testimonialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
    gap: 20,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 360,
    minWidth: 280,
  },
  testimonialCard: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: '100%',
  },
  testimonialContent: {
    padding: 24,
    justifyContent: 'space-between',
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  quoteIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  testimonialText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 20,
    flex: 1,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    fontSize: 18,
    fontWeight: '800',
  },
  authorDetails: {
    flex: 1,
  },
  nameWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  testimonialName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  testimonialRole: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});