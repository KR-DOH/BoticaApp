import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { TextInput, Button, Divider, Searchbar } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import {
  ShoppingCart,
  CirclePlus,
  Plus,
  Minus,
  Trash,
  FileText,
  Receipt,
  Banknote,
  CreditCard,
  Smartphone,
  ArrowLeftRight,
} from 'lucide-react-native';
import {
  addItem,
  removeItem,
  updateQuantity,
  setCustomer,
  setPaymentMethod,
  setReceiptType,
  setAmountReceived,
  setDiscount,
  clearCart,
} from '../store/slices/cartSlice';
import SaleCard from '../components/SaleCard';
import ReceiptModal from '../components/ReceiptModal';
import EmptyState from '../components/EmptyState';
import { salesService, productsService } from '../services/api';
import { COLORS } from '../constants';

const PAYMENT_METHODS = [
  { key: 'Efectivo', Icon: Banknote },
  { key: 'Tarjeta', Icon: CreditCard },
  { key: 'Yape', Icon: Smartphone },
  { key: 'Plin', Icon: Smartphone },
  { key: 'Transferencia', Icon: ArrowLeftRight },
];

const RECEIPT_TYPES = [
  { key: 'Boleta', series: 'B001', submitLabel: 'Completar Venta y Emitir Boleta' },
  { key: 'Factura', series: 'F001', submitLabel: 'Completar Venta y Emitir Factura' },
  { key: 'Nota de Venta', series: 'NV01', submitLabel: 'Emitir Nota de Venta' },
];

export default function SalesScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' or 'history'
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  // POS State from Redux
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  // Search & Products for POS Catalog selector
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [posLoading, setPosLoading] = useState(false);

  // History State
  const [salesHistory, setSalesHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyLoading, setHistoryLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Receipt Modal
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Load catalog for quick-add in POS
  const loadCatalog = useCallback(async () => {
    try {
      setPosLoading(true);
      const res = await productsService.getAll({
        search: catalogSearch.trim() || undefined,
        limit: 20,
      });
      if (res.success) {
        setCatalogProducts(res.products || []);
      }
    } catch (err) {
      console.error('Error loading POS catalog:', err);
    } finally {
      setPosLoading(false);
    }
  }, [catalogSearch]);

  // Load sales history
  const loadSalesHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const res = await salesService.getAll({
        search: historySearch.trim() || undefined,
      });
      if (res.success) {
        setSalesHistory(res.sales || []);
      }
    } catch (err) {
      console.error('Error loading sales history:', err);
    } finally {
      setHistoryLoading(false);
      setRefreshing(false);
    }
  }, [historySearch]);

  useEffect(() => {
    if (activeTab === 'pos') {
      loadCatalog();
    } else {
      loadSalesHistory();
    }
  }, [activeTab, loadCatalog, loadSalesHistory]);

  const onRefresh = () => {
    setRefreshing(true);
    if (activeTab === 'pos') {
      loadCatalog();
    } else {
      loadSalesHistory();
    }
  };

  // Complete Sale transaction
  const handleProcessSale = async () => {
    if (cart.items.length === 0) {
      Alert.alert('Carrito Vacío', 'Agregue al menos un medicamento a la venta.');
      return;
    }

    if (cart.receiptType === 'Factura') {
      const cleanRuc = String(cart.customerDocument || '').trim();
      if (!/^\d{11}$/.test(cleanRuc)) {
        Alert.alert('RUC requerido', 'Para emitir Factura Electrónica ingrese un RUC válido de 11 dígitos.');
        return;
      }
      if (!String(cart.customerName || '').trim() || cart.customerName === 'Cliente sin identificar') {
        Alert.alert('Razón social requerida', 'Ingrese el nombre o razón social del cliente para la Factura.');
        return;
      }
    }

    try {
      setPosLoading(true);
      const parsedReceived = parseFloat(cart.amountReceived);
      const salePayload = {
        cliente_nombre: cart.customerName || 'Cliente sin identificar',
        cliente_documento: cart.customerDocument || null,
        tipo_comprobante: cart.receiptType || 'Boleta',
        metodo_pago: cart.paymentMethod,
        monto_recibido: Number.isFinite(parsedReceived) && parsedReceived >= cart.total
          ? parsedReceived
          : cart.total,
        descuento: cart.discount,
        items: cart.items.map((i) => ({
          producto_id: i.product.id,
          cantidad: i.quantity,
        })),
      };

      const res = await salesService.create(salePayload);

      if (res.success && res.sale) {
        dispatch(clearCart());
        setSelectedReceipt(res.sale);
        loadCatalog(); // Refresh inventory
      }
    } catch (err) {
      Alert.alert('Error al Procesar Venta', err.message || 'No se pudo completar la transacción.');
    } finally {
      setPosLoading(false);
    }
  };

  const activeReceiptMeta =
    RECEIPT_TYPES.find((r) => r.key === cart.receiptType) || RECEIPT_TYPES[0];

  const estimatedChange =
    parseFloat(cart.amountReceived) >= cart.total
      ? (parseFloat(cart.amountReceived) - cart.total).toFixed(2)
      : '0.00';

  const leftColumn = (
    <View style={isWide ? styles.leftColWide : styles.fullCol}>
      {/* Quick Add Search */}
      <View style={styles.posSearchContainer}>
        <Searchbar
          placeholder="Buscar medicamento para añadir..."
          value={catalogSearch}
          onChangeText={setCatalogSearch}
          style={styles.posSearchBar}
          inputStyle={styles.searchInput}
          iconColor={COLORS.primary}
        />

        {catalogSearch.length > 0 && (
          <View style={styles.catalogDropdown}>
            {catalogProducts.length === 0 ? (
              <View style={styles.catalogEmpty}>
                <Text style={styles.catalogEmptyText}>
                  No se encontraron medicamentos con "{catalogSearch}".
                </Text>
              </View>
            ) : (
              <ScrollView style={styles.catalogList} nestedScrollEnabled>
                {catalogProducts.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={styles.catalogItem}
                    onPress={() => {
                      dispatch(addItem(p));
                      setCatalogSearch('');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Agregar ${p.nombre}`}
                  >
                    <View style={styles.flex1}>
                      <Text style={styles.catalogItemName}>{p.nombre}</Text>
                      <Text style={[styles.catalogItemStock, styles.tabular]}>
                        Stock: {p.stock}  |  S/ {parseFloat(p.precio).toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.addBtnCircle}>
                      <CirclePlus size={22} color={COLORS.primary} strokeWidth={2} />
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}
      </View>

      {/* Cart Items Card */}
      <View style={styles.panelCard}>
        <View style={styles.cartHeader}>
          <View style={styles.cartTitleRow}>
            <Text style={styles.cartTitle}>Detalle de la venta</Text>
            {cart.items.length > 0 && (
              <View style={styles.countPill}>
                <Text style={[styles.countPillText, styles.tabular]}>
                  {cart.items.reduce((acc, i) => acc + i.quantity, 0)} u.
                </Text>
              </View>
            )}
          </View>
          {cart.items.length > 0 && (
            <TouchableOpacity
              onPress={() => dispatch(clearCart())}
              style={styles.clearCartBtn}
              accessibilityRole="button"
              accessibilityLabel="Vaciar carrito"
            >
              <Text style={styles.clearCartText}>Vaciar carrito</Text>
            </TouchableOpacity>
          )}
        </View>

        {cart.items.length === 0 ? (
          <View style={styles.emptyCartBox}>
            <View style={styles.emptyIconCircle}>
              <ShoppingCart size={28} color={COLORS.textSecondary} strokeWidth={1.75} />
            </View>
            <Text style={styles.emptyCartText}>No hay productos en la caja</Text>
            <Text style={styles.emptyCartSub}>
              Busque un medicamento arriba para añadirlo a la venta.
            </Text>
          </View>
        ) : (
          <View>
            {cart.items.map((item, idx) => (
              <View
                key={item.product.id}
                style={[styles.cartRow, idx === cart.items.length - 1 && styles.cartRowLast]}
              >
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.product.nombre}
                  </Text>
                  <Text style={[styles.itemUnit, styles.tabular]}>
                    S/ {parseFloat(item.unitPrice).toFixed(2)} c/u  ·  Stock: {item.product.stock}
                  </Text>
                </View>

                <View style={styles.cartRowControls}>
                  <View style={styles.stepperContainer}>
                    <TouchableOpacity
                      style={styles.stepperBtn}
                      onPress={() =>
                        dispatch(
                          updateQuantity({
                            productId: item.product.id,
                            quantity: item.quantity - 1,
                          })
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Disminuir cantidad de ${item.product.nombre}`}
                    >
                      <Minus size={16} color={COLORS.dark} strokeWidth={2.2} />
                    </TouchableOpacity>
                    <Text style={[styles.stepperQty, styles.tabular]}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={[
                        styles.stepperBtn,
                        item.quantity >= item.product.stock && styles.stepperBtnDisabled,
                      ]}
                      disabled={item.quantity >= item.product.stock}
                      onPress={() =>
                        dispatch(
                          updateQuantity({
                            productId: item.product.id,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Aumentar cantidad de ${item.product.nombre}`}
                    >
                      <Plus
                        size={16}
                        color={item.quantity >= item.product.stock ? COLORS.textMuted : COLORS.dark}
                        strokeWidth={2.2}
                      />
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.itemLineTotal, styles.tabular]}>
                    S/ {parseFloat(item.subtotal).toFixed(2)}
                  </Text>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => dispatch(removeItem(item.product.id))}
                    accessibilityRole="button"
                    accessibilityLabel={`Eliminar ${item.product.nombre}`}
                  >
                    <Trash size={17} color={COLORS.error} strokeWidth={2} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  const rightColumn = (
    <View style={isWide ? styles.rightColWide : styles.fullCol}>
      {/* SUNAT Receipt Type, Customer & Payment Card */}
      <View style={styles.panelCard}>
        <Text style={styles.sectionHeading}>Comprobante SUNAT</Text>
        <View style={styles.receiptTypeGrid}>
          {RECEIPT_TYPES.map((type) => {
            const isSelected = cart.receiptType === type.key;
            return (
              <TouchableOpacity
                key={type.key}
                style={[styles.receiptChip, isSelected && styles.receiptChipActive]}
                onPress={() => dispatch(setReceiptType(type.key))}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[styles.receiptSeries, isSelected && styles.receiptSeriesActive]}
                >
                  {type.series}
                </Text>
                <Text
                  style={[styles.receiptChipText, isSelected && styles.receiptChipTextActive]}
                  numberOfLines={1}
                >
                  {type.key}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionHeading}>Datos del cliente</Text>
        <View style={styles.formRow}>
          <TextInput
            label={cart.receiptType === 'Factura' ? 'Razón Social *' : 'Nombre del Cliente'}
            value={cart.customerName}
            onChangeText={(val) => dispatch(setCustomer({ name: val }))}
            mode="outlined"
            outlineColor={COLORS.cardBorder}
            activeOutlineColor={COLORS.primary}
            style={[styles.input, styles.formField]}
          />
          <TextInput
            label={cart.receiptType === 'Factura' ? 'RUC (11 dígitos) *' : 'DNI / RUC'}
            value={cart.customerDocument}
            onChangeText={(val) => dispatch(setCustomer({ document: val }))}
            mode="outlined"
            outlineColor={COLORS.cardBorder}
            activeOutlineColor={COLORS.primary}
            keyboardType="numeric"
            maxLength={11}
            style={[styles.input, styles.docField]}
          />
        </View>

        <Text style={styles.sectionHeading}>Método de pago</Text>
        <View style={styles.paymentWrap}>
          {PAYMENT_METHODS.map(({ key, Icon }) => {
            const isSelected = cart.paymentMethod === key;
            return (
              <TouchableOpacity
                key={key}
                style={[styles.paymentChip, isSelected && styles.paymentChipActive]}
                onPress={() => dispatch(setPaymentMethod(key))}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Icon
                  size={15}
                  color={isSelected ? COLORS.surface : COLORS.textSecondary}
                  strokeWidth={2}
                />
                <Text style={[styles.paymentChipText, isSelected && styles.paymentChipTextActive]}>
                  {key}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.formRow}>
          <TextInput
            label="Monto recibido (S/)"
            value={String(cart.amountReceived || '')}
            onChangeText={(val) => dispatch(setAmountReceived(val))}
            keyboardType="numeric"
            mode="outlined"
            outlineColor={COLORS.cardBorder}
            activeOutlineColor={COLORS.primary}
            placeholder={cart.total.toFixed(2)}
            style={[styles.input, styles.halfInput]}
          />
          <TextInput
            label="Vuelto estimado (S/)"
            value={estimatedChange}
            mode="outlined"
            outlineColor={COLORS.cardBorder}
            editable={false}
            style={[styles.input, styles.halfInput, styles.readOnlyInput]}
          />
        </View>

        <TextInput
          label="Descuento especial (S/)"
          value={String(cart.discount || '')}
          onChangeText={(val) => dispatch(setDiscount(val))}
          keyboardType="numeric"
          mode="outlined"
          outlineColor={COLORS.cardBorder}
          activeOutlineColor={COLORS.primary}
          style={styles.input}
          placeholder="0.00"
        />
      </View>

      {/* Totals & Submit Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal (Op. gravada)</Text>
          <Text style={[styles.summaryValue, styles.tabular]}>S/ {cart.subtotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>IGV (18%)</Text>
          <Text style={[styles.summaryValue, styles.tabular]}>S/ {cart.igv.toFixed(2)}</Text>
        </View>
        {cart.discount > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Descuento</Text>
            <Text style={[styles.summaryValue, styles.tabular, { color: COLORS.error }]}>
              - S/ {parseFloat(cart.discount).toFixed(2)}
            </Text>
          </View>
        )}
        <Divider style={styles.summaryDivider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total a cobrar</Text>
          <Text style={[styles.totalValue, styles.tabular]}>S/ {cart.total.toFixed(2)}</Text>
        </View>

        <Button
          mode="contained"
          onPress={handleProcessSale}
          loading={posLoading}
          disabled={posLoading || cart.items.length === 0}
          buttonColor={COLORS.primary}
          style={styles.processBtn}
          contentStyle={styles.processBtnContent}
          labelStyle={styles.processBtnLabel}
        >
          {posLoading ? 'Procesando venta...' : activeReceiptMeta.submitLabel}
        </Button>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Top Tab Bar */}
      <View style={styles.tabBar}>
        <View style={[styles.tabBarInner, isWide && styles.maxWidthContainer]}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'pos' && styles.tabBtnActive]}
            onPress={() => setActiveTab('pos')}
            accessibilityRole="tab"
            accessibilityLabel="Nueva Venta POS"
            accessibilityState={{ selected: activeTab === 'pos' }}
          >
            <Receipt
              size={16}
              color={activeTab === 'pos' ? COLORS.primary : COLORS.textSecondary}
              strokeWidth={2}
            />
            <Text style={[styles.tabText, activeTab === 'pos' && styles.tabTextActive]}>
              Nueva Venta (POS)
            </Text>
            {cart.items.length > 0 && (
              <View style={styles.cartCountBadge}>
                <Text style={[styles.cartCountText, styles.tabular]}>{cart.items.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'history' && styles.tabBtnActive]}
            onPress={() => setActiveTab('history')}
            accessibilityRole="tab"
            accessibilityLabel="Historial de Ventas"
            accessibilityState={{ selected: activeTab === 'history' }}
          >
            <FileText
              size={16}
              color={activeTab === 'history' ? COLORS.primary : COLORS.textSecondary}
              strokeWidth={2}
            />
            <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
              Historial de Ventas
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* POS TAB */}
      {activeTab === 'pos' ? (
        <KeyboardAvoidingView
          style={styles.flex1}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.posScroll}
            contentContainerStyle={styles.posScrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
            }
          >
            <View style={[isWide ? styles.twoColGrid : styles.singleCol, isWide && styles.maxWidthContainer]}>
              {leftColumn}
              {rightColumn}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        /* HISTORY TAB */
        <View style={styles.flex1}>
          <View style={styles.historySearchBox}>
            <View style={styles.historySearchInner}>
              <Searchbar
                placeholder="Buscar por cliente o comprobante..."
                value={historySearch}
                onChangeText={setHistorySearch}
                style={styles.historySearchBar}
                inputStyle={styles.searchInput}
                iconColor={COLORS.primary}
              />
            </View>
          </View>

          <FlatList
            data={salesHistory}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.historyCardWrap}>
                <SaleCard
                  sale={item}
                  onViewReceipt={(s) => setSelectedReceipt(s)}
                />
              </View>
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[COLORS.primary]}
              />
            }
            ListEmptyComponent={
              !historyLoading && (
                <EmptyState
                  icon="receipt"
                  title="No hay ventas registradas"
                  description="Las ventas procesadas en el POS aparecerán aquí con su comprobante."
                  buttonText="Ir a Nueva Venta (POS)"
                  onButtonPress={() => setActiveTab('pos')}
                />
              )
            }
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      {/* Digital Receipt Modal */}
      <ReceiptModal
        visible={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        sale={selectedReceipt}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex1: {
    flex: 1,
  },
  maxWidthContainer: {
    width: '100%',
    maxWidth: 1320,
    alignSelf: 'center',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  tabBar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  tabBarInner: {
    flexDirection: 'row',
    gap: 10,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.border,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  cartCountBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartCountText: {
    color: COLORS.surface,
    fontSize: 11,
    fontWeight: '800',
  },
  posScroll: {
    flex: 1,
  },
  posScrollContent: {
    padding: 14,
    paddingBottom: 36,
  },
  twoColGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  singleCol: {
    gap: 12,
  },
  leftColWide: {
    flex: 1.35,
    minWidth: 0,
    gap: 12,
  },
  rightColWide: {
    flex: 0.95,
    minWidth: 340,
    gap: 12,
  },
  fullCol: {
    width: '100%',
    gap: 12,
  },
  posSearchContainer: {
    zIndex: 10,
  },
  posSearchBar: {
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    elevation: 0,
  },
  searchInput: {
    fontSize: 14,
    color: COLORS.dark,
  },
  catalogDropdown: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    maxHeight: 260,
    overflow: 'hidden',
  },
  catalogList: {
    maxHeight: 260,
  },
  catalogEmpty: {
    padding: 16,
    alignItems: 'center',
  },
  catalogEmptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  catalogItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  catalogItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  catalogItemStock: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  addBtnCircle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelCard: {
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  countPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  clearCartBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  clearCartText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.error,
  },
  emptyCartBox: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyCartText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyCartSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  cartRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  itemInfo: {
    flex: 1,
    minWidth: 140,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.dark,
  },
  itemUnit: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cartRowControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  stepperBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnDisabled: {
    opacity: 0.45,
  },
  stepperQty: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.dark,
    minWidth: 26,
    textAlign: 'center',
  },
  itemLineTotal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    minWidth: 74,
    textAlign: 'right',
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.errorLight,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  receiptTypeGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  receiptChip: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  receiptSeries: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  receiptSeriesActive: {
    color: 'rgba(255, 255, 255, 0.88)',
  },
  receiptChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dark,
    marginTop: 1,
  },
  receiptChipTextActive: {
    color: COLORS.surface,
  },
  formRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  formField: {
    flex: 1.25,
  },
  docField: {
    flex: 0.9,
  },
  halfInput: {
    flex: 1,
  },
  input: {
    backgroundColor: COLORS.surface,
    marginBottom: 6,
    fontSize: 13,
  },
  readOnlyInput: {
    backgroundColor: COLORS.lightGray,
  },
  paymentWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  paymentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  paymentChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  paymentChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dark,
  },
  paymentChipTextActive: {
    color: COLORS.surface,
  },
  summaryCard: {
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.dark,
  },
  summaryDivider: {
    marginVertical: 10,
    backgroundColor: COLORS.cardBorder,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  processBtn: {
    borderRadius: 12,
  },
  processBtnContent: {
    minHeight: 48,
  },
  processBtnLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  historySearchBox: {
    backgroundColor: COLORS.surface,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  historySearchInner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
  },
  historySearchBar: {
    borderRadius: 12,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    elevation: 0,
  },
  historyCardWrap: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
  },
  listContent: {
    paddingVertical: 10,
  },
});
