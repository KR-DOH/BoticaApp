import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Avatar, Button, Card, IconButton, Divider } from 'react-native-paper';
import { useSelector } from 'react-redux';
import KPICard from '../components/KPICard';
import SaleCard from '../components/SaleCard';
import ReceiptModal from '../components/ReceiptModal';
import { salesService, productsService, recipesService, reportsService } from '../services/api';
import { COLORS } from '../constants';

export default function HomeScreen({ navigation }) {
  const { user } = useSelector((state) => state.auth);

  const [kpis, setKpis] = useState({
    todayRevenue: 0,
    totalProducts: 0,
    lowStockCount: 0,
    pendingRecipes: 0,
  });
  const [recentSales, setRecentSales] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [salesSummary, productsRes, lowStockRes, recipesRes, allSalesRes] = await Promise.allSettled([
        salesService.getSummary(),
        productsService.getAll({ limit: 1 }),
        productsService.getLowStock(),
        recipesService.getAll({ estado: 'Pendiente' }),
        salesService.getAll({ limit: 5 }),
      ]);

      const todayRev = salesSummary.status === 'fulfilled' ? salesSummary.value.todayRevenue : 0;
      const totalProds = productsRes.status === 'fulfilled' ? productsRes.value.total : 0;
      const lowStock = lowStockRes.status === 'fulfilled' ? lowStockRes.value.count : 0;
      const pendingRec = recipesRes.status === 'fulfilled' ? recipesRes.value.recipes.length : 0;
      const recent = allSalesRes.status === 'fulfilled' ? allSalesRes.value.sales : [];

      setKpis({
        todayRevenue: todayRev,
        totalProducts: totalProds,
        lowStockCount: lowStock,
        pendingRecipes: pendingRec,
      });
      setRecentSales(recent);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Banner Greeting */}
      <View style={styles.topBanner}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingTitle}>
            ¡Hola, {user ? user.nombre.split(' ')[0] : 'Farmacéutico'}! 👋
          </Text>
          <Text style={styles.greetingSubtitle}>
            Bienvenido al Panel de Control de Boticas San Juan
          </Text>
        </View>
        <TouchableOpacity
          style={styles.menuIconBtn}
          onPress={() => navigation.openDrawer()}
        >
          <Avatar.Icon size={44} icon="menu" color="#FFFFFF" style={styles.menuAvatar} />
        </TouchableOpacity>
      </View>

      {/* Low Stock Warning Banner if any */}
      {kpis.lowStockCount > 0 && (
        <TouchableOpacity
          style={styles.alertBanner}
          onPress={() => navigation.navigate('Products')}
          activeOpacity={0.9}
        >
          <Avatar.Icon size={36} icon="alert" color={COLORS.warning} style={styles.alertIcon} />
          <View style={styles.alertTextContainer}>
            <Text style={styles.alertTitle}>Alerta de Stock Crítico</Text>
            <Text style={styles.alertDesc}>
              Hay {kpis.lowStockCount} medicamento(s) con inventario por debajo del mínimo.
            </Text>
          </View>
          <IconButton icon="chevron-right" size={20} iconColor={COLORS.warning} />
        </TouchableOpacity>
      )}

      {/* KPI Cards Grid */}
      <View style={styles.kpiSection}>
        <View style={styles.kpiRow}>
          <KPICard
            title="Ventas de Hoy"
            value={`S/. ${parseFloat(kpis.todayRevenue || 0).toFixed(2)}`}
            subtitle="Ingresos diarios registrados"
            icon="cash-multiple"
            color={COLORS.primary}
            onPress={() => navigation.navigate('Sales')}
          />
          <KPICard
            title="Productos Activos"
            value={String(kpis.totalProducts)}
            subtitle="Medicamentos en catálogo"
            icon="pill"
            color={COLORS.secondary}
            onPress={() => navigation.navigate('Products')}
          />
        </View>
        <View style={styles.kpiRow}>
          <KPICard
            title="Alertas de Stock"
            value={String(kpis.lowStockCount)}
            subtitle="Inventario bajo o agotado"
            icon="alert-octagon"
            color={kpis.lowStockCount > 0 ? COLORS.error : COLORS.success}
            onPress={() => navigation.navigate('Products')}
          />
          <KPICard
            title="Recetas Pendientes"
            value={String(kpis.pendingRecipes)}
            subtitle="Por atender en botica"
            icon="file-document-outline"
            color={COLORS.purple}
            onPress={() => navigation.navigate('Recipes')}
          />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Accesos Rápidos</Text>
      </View>

      <View style={styles.quickActionsGrid}>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: COLORS.primaryLight }]}
          onPress={() => navigation.navigate('Sales')}
        >
          <Avatar.Icon size={44} icon="cart-plus" color={COLORS.primary} style={styles.actionAvatar} />
          <Text style={[styles.actionText, { color: COLORS.primary }]}>Nueva Venta (POS)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: COLORS.secondaryLight }]}
          onPress={() => navigation.navigate('Products')}
        >
          <Avatar.Icon size={44} icon="plus-box" color={COLORS.secondary} style={styles.actionAvatar} />
          <Text style={[styles.actionText, { color: COLORS.secondary }]}>Gestionar Stock</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: COLORS.purpleLight }]}
          onPress={() => navigation.navigate('Recipes')}
        >
          <Avatar.Icon size={44} icon="prescription" color={COLORS.purple} style={styles.actionAvatar} />
          <Text style={[styles.actionText, { color: COLORS.purple }]}>Recetas Médicas</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: COLORS.accentLight }]}
          onPress={() => navigation.navigate('Reports')}
        >
          <Avatar.Icon size={44} icon="chart-bar" color={COLORS.accent} style={styles.actionAvatar} />
          <Text style={[styles.actionText, { color: COLORS.accent }]}>Reportes & PDF</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Sales Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Transacciones Recientes</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Sales')}>
          <Text style={styles.seeAllText}>Ver todas →</Text>
        </TouchableOpacity>
      </View>

      {recentSales.length > 0 ? (
        recentSales.map((sale) => (
          <SaleCard
            key={sale.id}
            sale={sale}
            onViewReceipt={(s) => setSelectedReceipt(s)}
          />
        ))
      ) : (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Text style={styles.emptyText}>No hay ventas registradas aún hoy.</Text>
            <Button
              mode="contained"
              buttonColor={COLORS.primary}
              onPress={() => navigation.navigate('Sales')}
              style={styles.emptyBtn}
            >
              Realizar Primera Venta
            </Button>
          </Card.Content>
        </Card>
      )}

      <View style={styles.bottomSpacer} />

      {/* Receipt Modal */}
      <ReceiptModal
        visible={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        sale={selectedReceipt}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBanner: {
    backgroundColor: COLORS.primaryDark,
    paddingTop: 24,
    paddingBottom: 28,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  greetingContainer: {
    flex: 1,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  greetingSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  menuIconBtn: {
    marginLeft: 10,
  },
  menuAvatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLight,
    marginHorizontal: 16,
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  alertIcon: {
    backgroundColor: 'transparent',
  },
  alertTextContainer: {
    flex: 1,
    marginLeft: 6,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
  },
  alertDesc: {
    fontSize: 11,
    color: '#78350F',
    marginTop: 2,
  },
  kpiSection: {
    paddingHorizontal: 10,
    marginTop: 10,
  },
  kpiRow: {
    flexDirection: 'row',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  actionCard: {
    width: '48%',
    minHeight: 96,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionAvatar: {
    backgroundColor: 'transparent',
    marginBottom: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 0,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  emptyBtn: {
    borderRadius: 10,
  },
  bottomSpacer: {
    height: 40,
  },
});