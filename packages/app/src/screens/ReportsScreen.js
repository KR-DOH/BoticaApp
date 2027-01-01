import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  RefreshControl,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { Avatar, Button } from 'react-native-paper';
import { LineChart, PieChart } from 'react-native-chart-kit';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { reportsService } from '../services/api';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../constants';

const CHART_COLORS = ['#15803D', '#0369A1', '#B45309', '#DC2626'];

export default function ReportsScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const res = await reportsService.getAnalytics();
      if (res.success && res.data) {
        setAnalytics(res.data);
      } else {
        setError('No se pudieron cargar los datos de reportes.');
      }
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError(err?.message || 'No se pudo conectar con el servicio de reportes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const onRefresh = () => {
    setRefreshing(true);
    loadAnalytics();
  };

  const [exporting, setExporting] = useState(null);

  const handleExport = async (type) => {
    try {
      setError(null);
      setExporting(type);
      if (Platform.OS === 'web') {
        const res = await reportsService.exportReport('sales', type);
        const blob = res.data;
        const ext = type === 'excel' ? 'xlsx' : type === 'pdf' ? 'pdf' : 'csv';
        const objectUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.setAttribute('download', `reporte_botica_${Date.now()}.${ext}`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(objectUrl);
      } else {
        const url =
          type === 'csv'
            ? reportsService.getExportCsvUrl('sales')
            : type === 'excel'
              ? reportsService.getExportExcelUrl()
              : reportsService.getExportPdfUrl();
        Linking.openURL(url);
      }
    } catch (err) {
      setError(err?.message || 'No se pudo descargar el reporte. Verifique su sesión.');
    } finally {
      setExporting(null);
    }
  };

  const isWide = screenWidth >= 900;
  const contentMaxWidth = 1120;
  const effectiveWidth = Math.min(screenWidth, contentMaxWidth);
  const chartWidth = Math.max(260, Math.min(effectiveWidth - 64, 720));

  const monthlyLabels = analytics?.monthlyData?.labels || ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
  const monthlyRevenues = analytics?.monthlyData?.revenue || [0, 0, 0, 0, 0, 0];

  const categoryData = analytics?.categoryData
    ? Object.entries(analytics.categoryData).map(([name, total], idx) => ({
        name,
        population: total,
        color: CHART_COLORS[idx % CHART_COLORS.length],
        legendFontColor: COLORS.textSecondary,
        legendFontSize: 12,
      }))
    : [];

  const summaryMetrics = [
    {
      label: 'Ingresos Totales',
      value: `S/. ${parseFloat(analytics?.totalRevenue || 0).toFixed(2)}`,
      detail: 'Ventas acumuladas',
      icon: 'currency-usd',
      color: CHART_COLORS[0],
      bg: COLORS.primaryLight,
    },
    {
      label: 'Transacciones',
      value: String(analytics?.totalSalesCount || 0),
      detail: 'Boletas emitidas',
      icon: 'receipt',
      color: CHART_COLORS[1],
      bg: COLORS.secondaryLight,
    },
    {
      label: 'Fármacos en Catálogo',
      value: String(analytics?.totalProducts || 0),
      detail: 'SKUs activos',
      icon: 'pill',
      color: CHART_COLORS[2],
      bg: COLORS.warningLight,
    },
    {
      label: 'Alertas de Stock',
      value: String(analytics?.lowStockCount || 0),
      detail: 'Inventario crítico',
      icon: 'alert-octagon-outline',
      color: (analytics?.lowStockCount || 0) > 0 ? CHART_COLORS[3] : CHART_COLORS[0],
      bg: (analytics?.lowStockCount || 0) > 0 ? COLORS.errorLight : COLORS.successLight,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.innerWrapper}>
        {/* Header & Export Action Bar */}
        <View style={styles.topSection}>
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>Reportes y Analítica Financiera</Text>
            <Text style={styles.headerSubtitle}>
              Métricas de desempeño, rotación de medicamentos y exportación oficial en tiempo real.
            </Text>
          </View>

          <View style={styles.exportBar}>
            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: CHART_COLORS[0] }]}
              onPress={() => handleExport('excel')}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Exportar reporte en formato Excel"
            >
              <Avatar.Icon size={24} icon="file-excel-outline" color={COLORS.surface} style={styles.exportIcon} />
              <Text style={styles.exportBtnText}>Excel (.xlsx)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: CHART_COLORS[3] }]}
              onPress={() => handleExport('pdf')}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Exportar reporte en formato PDF"
            >
              <Avatar.Icon size={24} icon="file-pdf-box" color={COLORS.surface} style={styles.exportIcon} />
              <Text style={styles.exportBtnText}>Reporte PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: CHART_COLORS[1] }]}
              onPress={() => handleExport('csv')}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Exportar datos en formato CSV"
            >
              <Avatar.Icon size={24} icon="file-delimited-outline" color={COLORS.surface} style={styles.exportIcon} />
              <Text style={styles.exportBtnText}>Datos CSV</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Loading State */}
        {loading && !analytics && (
          <View style={styles.sectionBlock}>
            <LoadingSkeleton variant="kpi" count={4} />
            <LoadingSkeleton variant="card" count={2} />
          </View>
        )}

        {/* Error State */}
        {!loading && error && !analytics && (
          <View style={styles.sectionBlock}>
            <EmptyState
              icon="chart-box-outline"
              title="No se pudieron cargar los reportes"
              description={error}
              buttonText="Reintentar"
              onButtonPress={loadAnalytics}
            />
          </View>
        )}

        {/* Main Content */}
        {(!loading || analytics) && !(!analytics && error) && (
          <>
            {error && (
              <View style={styles.errorBanner}>
                <Avatar.Icon size={28} icon="alert-circle-outline" color={COLORS.error} style={styles.bannerIcon} />
                <Text style={styles.errorBannerText}>{error}</Text>
                <Button mode="text" textColor={COLORS.error} compact onPress={loadAnalytics}>
                  Reintentar
                </Button>
              </View>
            )}

            {/* Flat Summary Metric Cards */}
            <View style={[styles.metricsGrid, isWide && styles.metricsGridWide]}>
              {summaryMetrics.map((item) => (
                <View key={item.label} style={[styles.metricCard, isWide && styles.metricCardWide]}>
                  <View style={styles.metricTopRow}>
                    <Text style={styles.metricLabel}>{item.label}</Text>
                    <View style={[styles.metricIconBox, { backgroundColor: item.bg }]}>
                      <Avatar.Icon size={26} icon={item.icon} color={item.color} style={styles.transparentBg} />
                    </View>
                  </View>
                  <Text style={[styles.metricValue, { color: item.color }]}>{item.value}</Text>
                  <Text style={styles.metricDetail}>{item.detail}</Text>
                </View>
              ))}
            </View>

            {/* Monthly Revenue Line Chart */}
            <View style={styles.panelCard}>
              <View style={styles.panelHeader}>
                <View style={[styles.panelIconBox, { backgroundColor: COLORS.primaryLight }]}>
                  <Avatar.Icon size={28} icon="chart-line" color={COLORS.primary} style={styles.transparentBg} />
                </View>
                <View style={styles.panelTitleWrap}>
                  <Text style={styles.panelTitle}>Tendencia de Ingresos Mensuales</Text>
                  <Text style={styles.panelSubtitle}>
                    Total de ventas en Soles (S/.) por mes en {new Date().getFullYear()}
                  </Text>
                </View>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chartScroll}>
                <LineChart
                  data={{
                    labels: monthlyLabels.slice(0, 8),
                    datasets: [
                      {
                        data: monthlyRevenues.slice(0, 8).map((v) => (v === 0 ? 0.1 : v)),
                        color: (opacity = 1) => `rgba(21, 128, 61, ${opacity})`,
                        strokeWidth: 3,
                      },
                    ],
                  }}
                  width={chartWidth}
                  height={230}
                  chartConfig={{
                    backgroundColor: COLORS.surface,
                    backgroundGradientFrom: COLORS.surface,
                    backgroundGradientTo: COLORS.surface,
                    decimalPlaces: 2,
                    color: (opacity = 1) => `rgba(21, 128, 61, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(71, 85, 105, ${opacity})`,
                    propsForBackgroundLines: {
                      stroke: COLORS.cardBorder,
                      strokeDasharray: '',
                    },
                    propsForDots: {
                      r: '4',
                      strokeWidth: '2',
                      stroke: COLORS.primary,
                    },
                  }}
                  bezier
                  style={styles.chart}
                />
              </ScrollView>
            </View>

            {/* Sales by Category Pie Chart */}
            {categoryData.length > 0 && (
              <View style={styles.panelCard}>
                <View style={styles.panelHeader}>
                  <View style={[styles.panelIconBox, { backgroundColor: COLORS.secondaryLight }]}>
                    <Avatar.Icon size={28} icon="chart-pie" color={COLORS.secondary} style={styles.transparentBg} />
                  </View>
                  <View style={styles.panelTitleWrap}>
                    <Text style={styles.panelTitle}>Ventas por Categoría Terapéutica</Text>
                    <Text style={styles.panelSubtitle}>
                      Distribución de facturación por línea de productos
                    </Text>
                  </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chartScroll}>
                  <PieChart
                    data={categoryData}
                    width={chartWidth}
                    height={210}
                    chartConfig={{
                      color: (opacity = 1) => `rgba(20, 83, 45, ${opacity})`,
                    }}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="12"
                    style={styles.chart}
                  />
                </ScrollView>
              </View>
            )}

            {/* Top Products Ranking */}
            {analytics?.topProducts && analytics.topProducts.length > 0 && (
              <View style={styles.panelCard}>
                <View style={styles.panelHeader}>
                  <View style={[styles.panelIconBox, { backgroundColor: COLORS.warningLight }]}>
                    <Avatar.Icon size={28} icon="trophy-outline" color={COLORS.warning} style={styles.transparentBg} />
                  </View>
                  <View style={styles.panelTitleWrap}>
                    <Text style={styles.panelTitle}>Top Medicamentos Más Vendidos</Text>
                    <Text style={styles.panelSubtitle}>
                      Ranking por cantidad de unidades despachadas
                    </Text>
                  </View>
                </View>

                {analytics.topProducts.map((p, idx) => (
                  <View
                    key={`${p.name}-${idx}`}
                    style={[
                      styles.rankRow,
                      idx === analytics.topProducts.length - 1 && styles.rankRowLast,
                    ]}
                  >
                    <View style={[styles.rankBadge, idx === 0 && styles.rankBadgeFirst]}>
                      <Text style={[styles.rankText, idx === 0 && styles.rankTextFirst]}>
                        #{idx + 1}
                      </Text>
                    </View>
                    <Text style={styles.rankName} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text style={styles.rankQuantity}>{p.quantity} unid.</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        <View style={styles.bottomSpacer} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    alignItems: 'center',
  },
  innerWrapper: {
    width: '100%',
    maxWidth: 1120,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  topSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: SPACING.md,
  },
  headerCopy: {
    marginBottom: SPACING.md,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.extrabold,
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs + 2,
    lineHeight: 20,
  },
  exportBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  exportBtn: {
    flexGrow: 1,
    flexBasis: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md - 4,
    borderRadius: BORDER_RADIUS.md,
  },
  exportIcon: {
    backgroundColor: 'transparent',
    marginRight: SPACING.xs + 2,
  },
  exportBtnText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
  sectionBlock: {
    marginTop: SPACING.sm,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.errorLight,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.error,
    paddingHorizontal: SPACING.md - 4,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  bannerIcon: {
    backgroundColor: 'transparent',
    marginRight: SPACING.sm,
  },
  errorBannerText: {
    flex: 1,
    color: COLORS.error,
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md - 4,
    marginBottom: SPACING.md,
  },
  metricsGridWide: {
    flexWrap: 'nowrap',
  },
  metricCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 150,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  metricCardWide: {
    width: '24%',
  },
  metricTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  metricLabel: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textSecondary,
    paddingRight: SPACING.xs,
  },
  metricIconBox: {
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transparentBg: {
    backgroundColor: 'transparent',
  },
  metricValue: {
    fontSize: TYPOGRAPHY.fontSize.xxl,
    fontWeight: TYPOGRAPHY.fontWeight.extrabold,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  metricDetail: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  panelCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  panelIconBox: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm + 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md - 4,
  },
  panelTitleWrap: {
    flex: 1,
  },
  panelTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.text,
  },
  panelSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  chartScroll: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
  },
  chart: {
    borderRadius: BORDER_RADIUS.md,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md - 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  rankRowLast: {
    borderBottomWidth: 0,
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md - 4,
  },
  rankBadgeFirst: {
    backgroundColor: COLORS.warningLight,
  },
  rankText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  rankTextFirst: {
    color: COLORS.warning,
  },
  rankName: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.text,
    paddingRight: SPACING.sm,
  },
  rankQuantity: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  bottomSpacer: {
    height: SPACING.xl,
  },
});
