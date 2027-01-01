import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Button } from 'react-native-paper';
import { useSelector } from 'react-redux';
import {
  Menu,
  TriangleAlert,
  FileText,
  ChevronRight,
  ShoppingCart,
  PackagePlus,
  ClipboardList,
  ChartColumn,
  ArrowRight,
  Calendar,
} from 'lucide-react-native';
import KPICard from '../components/KPICard';
import SaleCard from '../components/SaleCard';
import ReceiptModal from '../components/ReceiptModal';
import { salesService, productsService, recipesService } from '../services/api';
import { COLORS } from '../constants';

const QUICK_ACTIONS = [
  {
    key: 'sales',
    title: 'Nueva Venta (POS)',
    subtitle: 'Emitir boleta o factura',
    route: 'Sales',
    Icon: ShoppingCart,
    color: COLORS.primary,
    bg: COLORS.primaryLight,
  },
  {
    key: 'products',
    title: 'Gestionar Stock',
    subtitle: 'Catálogo e inventario',
    route: 'Products',
    Icon: PackagePlus,
    color: COLORS.secondary,
    bg: COLORS.secondaryLight,
  },
  {
    key: 'recipes',
    title: 'Recetas Médicas',
    subtitle: 'Pendientes y despachadas',
    route: 'Recipes',
    Icon: ClipboardList,
    color: COLORS.purple,
    bg: COLORS.purpleLight,
  },
  {
    key: 'reports',
    title: 'Reportes y PDF',
    subtitle: 'Métricas y exportación',
    route: 'Reports',
    Icon: ChartColumn,
    color: COLORS.info,
    bg: COLORS.infoLight,
  },
];

export default function HomeScreen({ navigation }) {
  const { user } = useSelector((state) => state.auth);
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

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

  const firstName = user?.nombre ? user.nombre.split(' ')[0] : 'Farmacéutico';
  const todayLabel = new Date().toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Top Banner Greeting */}
      <View style={styles.topBanner}>
        <View style={[styles.bannerInner, isWide && styles.maxWidthContainer]}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greetingTitle}>Hola, {firstName}</Text>
            <Text style={styles.greetingSubtitle}>
              Panel de control de Boticas San Juan
            </Text>
            <View style={styles.dateRow}>
              <Calendar size={13} color="rgba(255, 255, 255, 0.85)" strokeWidth={2} />
              <Text style={styles.dateText}>{todayLabel}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.menuIconBtn}
            onPress={() => navigation.openDrawer()}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Abrir menú lateral"
          >
            <Menu size={22} color={COLORS.surface} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.bodyContent, isWide && styles.maxWidthContainer]}>
        {/* Operational Alert Banners */}
        {(kpis.lowStockCount > 0 || kpis.pendingRecipes > 0) && (
          <View style={[styles.alertsContainer, isWide && styles.alertsContainerWide]}>
            {kpis.lowStockCount > 0 && (
              <TouchableOpacity
                style={[styles.alertBanner, styles.alertWarning, isWide && styles.alertFlex]}
                onPress={() => navigation.navigate('Products')}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Alerta de stock crítico: ${kpis.lowStockCount} medicamentos por debajo del mínimo`}
              >
                <View style={styles.alertIconWrapWarning}>
                  <TriangleAlert size={18} color={COLORS.warning} strokeWidth={2} />
                </View>
                <View style={styles.alertTextContainer}>
                  <Text style={styles.alertTitleWarning}>Alerta de stock crítico</Text>
                  <Text style={styles.alertDescWarning}>
                    {kpis.lowStockCount} medicamento(s) por debajo del inventario mínimo.
                  </Text>
                </View>
                <ChevronRight size={18} color={COLORS.warning} strokeWidth={2} />
              </TouchableOpacity>
            )}

            {kpis.pendingRecipes > 0 && (
              <TouchableOpacity
                style={[styles.alertBanner, styles.alertInfo, isWide && styles.alertFlex]}
                onPress={() => navigation.navigate('Recipes')}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Recetas pendientes: ${kpis.pendingRecipes} por atender`}
              >
                <View style={styles.alertIconWrapInfo}>
                  <FileText size={18} color={COLORS.info} strokeWidth={2} />
                </View>
                <View style={styles.alertTextContainer}>
                  <Text style={styles.alertTitleInfo}>Recetas médicas pendientes</Text>
                  <Text style={styles.alertDescInfo}>
                    {kpis.pendingRecipes} receta(s) en espera de atención en botica.
                  </Text>
                </View>
                <ChevronRight size={18} color={COLORS.info} strokeWidth={2} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* KPI Cards Grid */}
        <View style={styles.kpiSection}>
          <View style={styles.kpiGrid}>
            <View style={isWide ? styles.kpiColWide : styles.kpiColNarrow}>
              <KPICard
                title="Ventas de Hoy"
                value={`S/ ${parseFloat(kpis.todayRevenue || 0).toFixed(2)}`}
                subtitle="Ingresos diarios registrados"
                icon="cash-multiple"
                color={COLORS.primary}
                onPress={() => navigation.navigate('Sales')}
              />
            </View>
            <View style={isWide ? styles.kpiColWide : styles.kpiColNarrow}>
              <KPICard
                title="Productos Activos"
                value={String(kpis.totalProducts)}
                subtitle="Medicamentos en catálogo"
                icon="pill"
                color={COLORS.secondary}
                onPress={() => navigation.navigate('Products')}
              />
            </View>
            <View style={isWide ? styles.kpiColWide : styles.kpiColNarrow}>
              <KPICard
                title="Alertas de Stock"
                value={String(kpis.lowStockCount)}
                subtitle="Inventario bajo o agotado"
                icon="alert-octagon"
                color={kpis.lowStockCount > 0 ? COLORS.error : COLORS.success}
                onPress={() => navigation.navigate('Products')}
              />
            </View>
            <View style={isWide ? styles.kpiColWide : styles.kpiColNarrow}>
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
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Accesos rápidos</Text>
        </View>

        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map(({ key, title, subtitle, route, Icon, color, bg }) => (
            <TouchableOpacity
              key={key}
              style={[styles.actionCard, isWide ? styles.actionCardWide : styles.actionCardNarrow]}
              onPress={() => navigation.navigate(route)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${title}: ${subtitle}`}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: bg }]}>
                <Icon size={20} color={color} strokeWidth={2} />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>{title}</Text>
                <Text style={styles.actionSubtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Sales Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transacciones recientes</Text>
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={() => navigation.navigate('Sales')}
            accessibilityRole="button"
            accessibilityLabel="Ver todas las ventas"
          >
            <Text style={styles.seeAllText}>Ver todas</Text>
            <ArrowRight size={15} color={COLORS.primary} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {recentSales.length > 0 ? (
          <View style={styles.salesList}>
            {recentSales.map((sale) => (
              <SaleCard
                key={sale.id}
                sale={sale}
                onViewReceipt={(s) => setSelectedReceipt(s)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {loading ? 'Cargando transacciones...' : 'No hay ventas registradas aún hoy'}
            </Text>
            {!loading && (
              <>
                <Text style={styles.emptySubtitle}>
                  Inicia una venta en el punto de venta para ver el historial aquí.
                </Text>
                <Button
                  mode="contained"
                  buttonColor={COLORS.primary}
                  onPress={() => navigation.navigate('Sales')}
                  style={styles.emptyBtn}
                  contentStyle={styles.emptyBtnContent}
                >
                  Realizar primera venta
                </Button>
              </>
            )}
          </View>
        )}
      </View>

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
  scrollContent: {
    paddingBottom: 36,
  },
  maxWidthContainer: {
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
  },
  topBanner: {
    backgroundColor: COLORS.primaryDark,
    paddingVertical: 22,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  bannerInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  greetingContainer: {
    flex: 1,
    minWidth: 0,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.surface,
    letterSpacing: -0.3,
  },
  greetingSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 3,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    textTransform: 'capitalize',
  },
  menuIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyContent: {
    paddingTop: 16,
  },
  alertsContainer: {
    paddingHorizontal: 14,
    gap: 10,
    marginBottom: 8,
  },
  alertsContainerWide: {
    flexDirection: 'row',
  },
  alertFlex: {
    flex: 1,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  alertWarning: {
    backgroundColor: COLORS.warningLight,
    borderColor: COLORS.warning,
  },
  alertInfo: {
    backgroundColor: COLORS.infoLight,
    borderColor: COLORS.info,
  },
  alertIconWrapWarning: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.warning,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconWrapInfo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTextContainer: {
    flex: 1,
    minWidth: 0,
  },
  alertTitleWarning: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.warning,
  },
  alertDescWarning: {
    fontSize: 12,
    color: COLORS.dark,
    marginTop: 2,
  },
  alertTitleInfo: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.info,
  },
  alertDescInfo: {
    fontSize: 12,
    color: COLORS.dark,
    marginTop: 2,
  },
  kpiSection: {
    paddingHorizontal: 8,
    marginTop: 4,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  kpiColWide: {
    width: '25%',
  },
  kpiColNarrow: {
    width: '50%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 72,
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  actionCardWide: {
    width: '23.2%',
    marginHorizontal: '0.9%',
    marginBottom: 10,
  },
  actionCardNarrow: {
    width: '47.5%',
    marginHorizontal: '1.25%',
    marginBottom: 10,
  },
  actionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  actionSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  salesList: {
    paddingHorizontal: 2,
  },
  emptyCard: {
    marginHorizontal: 14,
    padding: 24,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 14,
    maxWidth: 360,
  },
  emptyBtn: {
    borderRadius: 10,
  },
  emptyBtnContent: {
    minHeight: 44,
    paddingHorizontal: 12,
  },
});
