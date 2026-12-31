import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from 'react-native-paper';
import { MapPin, Phone, Mail, Clock } from 'lucide-react-native';
import { COLORS } from '../constants';

const contacts = [[MapPin, 'Sede principal', 'Av. Principal 123, Lima - Peru'], [Phone, 'Central telefonica', '(01) 123-4567 / 987-654-321'], [Mail, 'Correo electronico', 'contacto@boticassanjuan.com'], [Clock, 'Horario de atencion', 'Lunes a domingo, las 24 horas']];
export default function ContactScreen() {
  return <ScrollView style={styles.container} contentContainerStyle={styles.content}><Text style={styles.eyebrow}>ESTAMOS PARA AYUDARTE</Text><Text style={styles.title}>Contacto</Text><Text style={styles.lead}>Elige el canal que prefieras y recibe orientación de nuestro equipo.</Text>{contacts.map(([Icon, label, value]) => <Card key={label} style={styles.card}><Card.Content style={styles.row}><View style={styles.icon}><Icon size={22} color={COLORS.primary} /></View><View><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View></Card.Content></Card>)}</ScrollView>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F5F8F7' }, content: { padding: 24, maxWidth: 760, alignSelf: 'center', width: '100%' }, eyebrow: { color: COLORS.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 }, title: { color: COLORS.text, fontSize: 32, fontWeight: '800', marginTop: 8 }, lead: { color: COLORS.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 12, marginBottom: 22 }, card: { borderRadius: 10, marginBottom: 12, backgroundColor: '#FFFFFF' }, row: { flexDirection: 'row', alignItems: 'center', gap: 16 }, icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }, label: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' }, value: { color: COLORS.text, fontSize: 15, fontWeight: '700', marginTop: 4 } });
