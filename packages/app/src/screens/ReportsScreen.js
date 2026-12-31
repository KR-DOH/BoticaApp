import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { Card, Button, Avatar, IconButton } from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import KPICard from '../components/KPICard';
import { reportsService } from '../services/api';
import { COLORS } from '../constants';

const screenWidth = Dimensions.get('window').width;

export default function ReportsScreen() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await reportsService.getAnalytics();
      if (res.success && res.data) {
        setAnalytics(res.data);
      }
    } catch (err) {
      console.error('Error loading analytics:', err);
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

  const handleExport = (type) => {
    let url = '';
    if (type === 'csv') {
      url = reportsService.getExportCsvUrl('sales');
    } else if (type === 'excel') {
      url = reportsService.getExportExcelUrl();
    } else if (type === 'pdf') {
      url = reportsService.getExportPdfUrl();
    }

    if (Platform.OS === 'web') {
      window.open(url, '_blank');
    } else {
      Linking.openURL(url);
    }
  };

  const chartWidth = Math.min(screenWidth - 40, 700);

  // Line chart data
  const monthlyLabels = analytics?.monthlyData?.labels || ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
  const monthlyRevenues = analytics?.monthlyData?.revenue || [0, 0, 0, 0, 0, 0];

  // Pie chart data for categories
  const categoryData = analytics?.categoryData
    ? Object.entries(analytics.categoryData).map(([name, total], idx) => {
        const colors = [COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.purple, COLORS.teal, COLORS.warning];
        return {
          name,
          population: total,
          color: colors[idx % colors.length],
          legendFontColor: COLORS.text,
          legendFontSize: 11,
        };
      })
    : [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Export Banner */}
      <View style={styles.topSection}>
        <Text style={styles.headerTitle}>Reportes y Analítica Financiera</Text>
        <Text style={styles.headerSubtitle}>
          Métricas de desempeño, gráficos de rotación de medicamentos y exportación oficial.
        </Text>

        <View style={styles.exportButtonsRow}>
          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: '#107C41' }]} // Excel green
            onPress={() => handleExport('excel')}
            activeOpacity={0.85}
          >
            <Avatar.Icon size={32} icon="file-excel-outline" color="#FFFFFF" style={styles.exportAvatar} />
            <Text style={styles.exportBtnText}>Excel (.xlsx)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: '#E11D48' }]} // PDF red
            onPress={() => handleExport('pdf')}
            activeOpacity={0.85}
          >
            <Avatar.Icon size={32} icon="file-pdf-box" color="#FFFFFF" style={styles.exportAvatar} />
            <Text style={styles.exportBtnText}>Reporte PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: '#0284C7' }]} // CSV blue
            onPress={() => handleExport('csv')}
            activeOpacity={0.85}
          >
            <Avatar.Icon size={32} icon="file-delimited-outline" color="#FFFFFF" style={styles.exportAvatar} />
            <Text style={styles.exportBtnText}>Datos CSV</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* KPI Overview Cards */}
      <View style={styles.kpiContainer}>
        <View style={styles.kpiRow}>
          <KPICard
            title="Ingresos Totales"
            value={`S/. ${parseFloat(analytics?.totalRevenue || 0).toFixed(2)}`}
            subtitle="Ventas acumuladas"
            icon="currency-usd"
            color={COLORS.primary}
          />
          <KPICard
            title="Transacciones"
            value={String(analytics?.totalSalesCount || 0)}
            subtitle="Boletas emitidas"
            icon="receipt"
            color={COLORS.secondary}
          />
        </View>
        <View style={styles.kpiRow}>
          <KPICard
            title="Fármacos en Catálogo"
            value={String(analytics?.totalProducts || 0)}
            subtitle="SKUs activos"
            icon="pill"
            color={COLORS.purple}
          />
          <KPICard
            title="Alertas de Stock"
            value={String(analytics?.lowStockCount || 0)}
            subtitle="Inventario crítico"
            icon="alert-octagon"
            color={analytics?.lowStockCount > 0 ? COLORS.error : COLORS.success}
          />
        </View>
      </View>

      {/* Monthly Revenue Trends Line Chart */}
      <Card style={styles.chartCard}>
        <Card.Content style={styles.chartCardContent}>
          <View style={styles.chartHeader}>
            <Avatar.Icon size={36} icon="chart-line" color={COLORS.primary} style={styles.chartIcon} />
            <View>
              <Text style={styles.chartTitle}>Tendencia de Ingresos Mensuales</Text>
              <Text style={styles.chartSub}>Total de ventas en Soles (S/.) por mes en {new Date().getFullYear()}</Text>
            </View>
          </View>

          <LineChart
            data={{
              labels: monthlyLabels.slice(0, 8),
              datasets: [
                {
                  data: monthlyRevenues.slice(0, 8).map((v) => (v === 0 ? 0.1 : v)),
                  color: (opacity = 1) => `rgba(0, 168, 107, ${opacity})`,
                  strokeWidth: 3,
                },
              ],
            }}
            width={chartWidth}
            height={220}
            chartConfig={{
              backgroundColor: '#FFFFFF',
              backgroundGradientFrom: '#FFFFFF',
              backgroundGradientTo: '#F8FAFC',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(0, 168, 107, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '5',
                strokeWidth: '2',
                stroke: COLORS.primary,
              },
            }}
            bezier
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* Sales by Category Pie Chart */}
      {categoryData.length > 0 && (
        <Card style={styles.chartCard}>
          <Card.Content style={styles.chartCardContent}>
            <View style={styles.chartHeader}>
              <Avatar.Icon size={36} icon="chart-pie" color={COLORS.secondary} style={styles.chartIcon} />
              <View>
                <Text style={styles.chartTitle}>Ventas por Categoría Terapéutica</Text>
                <Text style={styles.chartSub}>Distribución de facturación por línea de productos</Text>
              </View>
            </View>

            <PieChart
              data={categoryData}
              width={chartWidth}
              height={200}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="10"
              style={styles.chart}
            />
          </Card.Content>
        </Card>
      )}

      {/* Top 5 Products Table */}
      {analytics?.topProducts && analytics.topProducts.length > 0 && (
        <Card style={styles.chartCard}>
          <Card.Content>
            <View style={styles.chartHeader}>
              <Avatar.Icon size={36} icon="trophy-outline" color={COLORS.accent} style={styles.chartIcon} />
              <View>
                <Text style={styles.chartTitle}>Top Medicamentos Más Vendidos</Text>
                <Text style={styles.chartSub}>Ranking por cantidad de unidades despachadas</Text>
              </View>
            </View>

            {analytics.topProducts.map((p, idx) => (
              <View key={idx} style={styles.rankRow}>
                <View style={[styles.rankBadge, idx === 0 && styles.rankBadgeFirst]}>
                  <Text style={[styles.rankText, idx === 0 && styles.rankTextFirst]}>
                    #{idx + 1}
                  </Text>
                </View>
                <Text style={styles.rankName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.rankQuantity}>{p.quantity} unid.</Text>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  topSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  exportButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },
  exportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    elevation: 3,
  },
  exportAvatar: {
    backgroundColor: 'transparent',
    marginRight: 4,
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  kpiContainer: {
    paddingHorizontal: 10,
    marginTop: 10,
  },
  kpiRow: {
    flexDirection: 'row',
  },
  chartCard: {
    marginHorizontal: 14,
    marginVertical: 8,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  chartCardContent: {
    alignItems: 'center',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 12,
    width: '100%',
  },
  chartIcon: {
    backgroundColor: 'transparent',
    marginRight: 8,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  chartSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  chart: {
    borderRadius: 16,
    marginVertical: 6,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  rankBadgeFirst: {
    backgroundColor: COLORS.accentLight,
  },
  rankText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  rankTextFirst: {
    color: COLORS.accent,
  },
  rankName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  rankQuantity: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  bottomSpacer: {
    height: 40,
  },
});