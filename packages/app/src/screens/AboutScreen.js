import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from 'react-native-paper';
import { HeartPulse, ShieldCheck, Users, Target } from 'lucide-react-native';
import { COLORS } from '../constants';

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>QUIENES SOMOS</Text>
      <Text style={styles.title}>Salud cercana, atención confiable</Text>
      <Text style={styles.lead}>En Boticas San Juan combinamos orientación farmacéutica, productos certificados y tecnología para acompañar el cuidado de cada familia.</Text>
      <Card style={styles.story}><Card.Content><Text style={styles.cardTitle}>Nuestro compromiso</Text><Text style={styles.body}>Trabajamos para que encontrar el tratamiento adecuado sea una experiencia clara, segura y humana, con información responsable y un servicio disponible cuando lo necesites.</Text></Card.Content></Card>
      <View style={styles.grid}>
        {[['HeartPulse', 'Cuidado integral', HeartPulse], ['ShieldCheck', 'Calidad y seguridad', ShieldCheck], ['Users', 'Atención humana', Users], ['Target', 'Servicio responsable', Target]].map(([key, label, Icon]) => <View style={styles.value} key={key}><Icon size={24} color={COLORS.primary} /><Text style={styles.valueText}>{label}</Text></View>)}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F5F8F7' }, content: { padding: 24, maxWidth: 850, alignSelf: 'center', width: '100%' }, eyebrow: { color: COLORS.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 }, title: { color: COLORS.text, fontSize: 32, fontWeight: '800', marginTop: 8 }, lead: { color: COLORS.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 12 }, story: { marginTop: 28, borderRadius: 10, backgroundColor: '#FFFFFF' }, cardTitle: { color: COLORS.text, fontSize: 20, fontWeight: '800' }, body: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22, marginTop: 10 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 20 }, value: { backgroundColor: '#E8F8F2', padding: 18, borderRadius: 10, flexGrow: 1, flexBasis: '42%', minWidth: 150 }, valueText: { color: COLORS.text, fontWeight: '700', marginTop: 12 } });
