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
} from 'react-native';
import { TextInput, Button, Card, IconButton, Divider, Searchbar } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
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

const PAYMENT_METHODS = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];
const RECEIPT_TYPES = ['Boleta', 'Factura', 'Nota de Venta'];

export default function SalesScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' or 'history'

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

  return (
    <View style={styles.container}>
      {/* Top Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'pos' && styles.tabBtnActive]}
          onPress={() => setActiveTab('pos')}
          accessibilityRole="tab"
          accessibilityLabel="Nueva Venta POS"
          accessibilityState={{ selected: activeTab === 'pos' }}
        >
          <Text style={[styles.tabText, activeTab === 'pos' && styles.tabTextActive]}>
            Nueva Venta (POS)
          </Text>
          {cart.items.length > 0 && (
            <View style={styles.cartCountBadge}>
              <Text style={styles.cartCountText}>{cart.items.length}</Text>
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
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
            Historial de Ventas
          </Text>
        </TouchableOpacity>
      </View>

      {/* POS TAB */}
      {activeTab === 'pos' ? (
        <KeyboardAvoidingView
          style={styles.flex1}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.posScroll}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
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
                  {catalogProducts.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      style={styles.catalogItem}
                      onPress={() => {
                        dispatch(addItem(p));
                        setCatalogSearch('');
                      }}
                    >
                      <View style={styles.flex1}>
                        <Text style={styles.catalogItemName}>{p.nombre}</Text>
                        <Text style={styles.catalogItemStock}>
                          Stock: {p.stock} | S/. {parseFloat(p.precio).toFixed(2)}
                        </Text>
                      </View>
                      <IconButton
                        icon="plus-circle"
                        size={24}
                        iconColor={COLORS.primary}
                        accessibilityLabel={`Agregar ${p.nombre}`}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Cart Items List */}
            <Card style={styles.cartCard}>
              <Card.Content style={styles.cartContent}>
                <View style={styles.cartHeader}>
                  <Text style={styles.cartTitle}>Detalle de la Venta</Text>
                  {cart.items.length > 0 && (
                    <TouchableOpacity onPress={() => dispatch(clearCart())}>
                      <Text style={styles.clearCartText}>Vaciar Carrito</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {cart.items.length === 0 ? (
                  <View style={styles.emptyCartBox}>
                    <IconButton icon="cart-outline" size={40} iconColor={COLORS.textSecondary} />
                    <Text style={styles.emptyCartText}>No hay productos en la caja.</Text>
                    <Text style={styles.emptyCartSub}>
                      Busque arriba o vaya al catálogo para agregar medicamentos.
                    </Text>
                  </View>
                ) : (
                  cart.items.map((item) => (
                    <View key={item.product.id} style={styles.cartRow}>
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName} numberOfLines={2}>
                          {item.product.nombre}
                        </Text>
                        <Text style={styles.itemUnit}>
                          S/. {parseFloat(item.unitPrice).toFixed(2)} c/u
                        </Text>
                      </View>

                      {/* Quantity Stepper */}
                      <View style={styles.stepperContainer}>
                        <IconButton
                          icon="minus"
                          size={16}
                          onPress={() =>
                            dispatch(
                              updateQuantity({
                                productId: item.product.id,
                                quantity: item.quantity - 1,
                              })
                            )
                          }
                          style={styles.stepperBtn}
                        />
                        <Text style={styles.stepperQty}>{item.quantity}</Text>
                        <IconButton
                          icon="plus"
                          size={16}
                          onPress={() =>
                            dispatch(
                              updateQuantity({
                                productId: item.product.id,
                                quantity: item.quantity + 1,
                              })
                            )
                          }
                          style={styles.stepperBtn}
                          disabled={item.quantity >= item.product.stock}
                        />
                      </View>

                      <Text style={styles.itemLineTotal}>
                        S/. {parseFloat(item.subtotal).toFixed(2)}
                      </Text>

                      <IconButton
                        icon="delete-outline"
                        size={18}
                        iconColor={COLORS.error}
                        onPress={() => dispatch(removeItem(item.product.id))}
                        style={styles.deleteBtn}
                      />
                    </View>
                  ))
                )}
              </Card.Content>
            </Card>

            {/* Customer & Payment Setup */}
            <Card style={styles.cartCard}>
              <Card.Content>
                <Text style={styles.sectionHeading}>Tipo de Comprobante (SUNAT)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.paymentScroll}>
                  {RECEIPT_TYPES.map((type) => {
                    const isSelected = cart.receiptType === type;
                    return (
                      <TouchableOpacity
                        key={type}
                        style={[styles.paymentChip, isSelected && styles.paymentChipActive]}
                        onPress={() => dispatch(setReceiptType(type))}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                      >
                        <Text style={[styles.paymentChipText, isSelected && styles.paymentChipTextActive]}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <Text style={styles.sectionHeading}>Datos del Cliente</Text>
                <View style={styles.formRow}>
                  <TextInput
                    label={cart.receiptType === 'Factura' ? 'Razón Social *' : 'Nombre del Cliente'}
                    value={cart.customerName}
                    onChangeText={(val) => dispatch(setCustomer({ name: val }))}
                    mode="outlined"
                    style={[styles.input, styles.halfInput]}
                  />
                  <TextInput
                    label={cart.receiptType === 'Factura' ? 'RUC (11 dígitos) *' : 'DNI / RUC'}
                    value={cart.customerDocument}
                    onChangeText={(val) => dispatch(setCustomer({ document: val }))}
                    mode="outlined"
                    keyboardType="numeric"
                    maxLength={11}
                    style={[styles.input, styles.halfInput]}
                  />
                </View>

                <View style={styles.formRow}>
                  <TextInput
                    label="Monto Recibido (S/)"
                    value={String(cart.amountReceived || '')}
                    onChangeText={(val) => dispatch(setAmountReceived(val))}
                    keyboardType="numeric"
                    mode="outlined"
                    placeholder={cart.total.toFixed(2)}
                    style={[styles.input, styles.halfInput]}
                  />
                  <TextInput
                    label="Vuelto Estimado (S/)"
                    value={
                      parseFloat(cart.amountReceived) >= cart.total
                        ? (parseFloat(cart.amountReceived) - cart.total).toFixed(2)
                        : '0.00'
                    }
                    mode="outlined"
                    editable={false}
                    style={[styles.input, styles.halfInput]}
                  />
                </View>

                <Text style={styles.sectionHeading}>Método de Pago</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.paymentScroll}>
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = cart.paymentMethod === method;
                    return (
                      <TouchableOpacity
                        key={method}
                        style={[styles.paymentChip, isSelected && styles.paymentChipActive]}
                        onPress={() => dispatch(setPaymentMethod(method))}
                      >
                        <Text style={[styles.paymentChipText, isSelected && styles.paymentChipTextActive]}>
                          {method}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <TextInput
                  label="Descuento Especial (S/.)"
                  value={String(cart.discount || '')}
                  onChangeText={(val) => dispatch(setDiscount(val))}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  placeholder="0.00"
                />
              </Card.Content>
            </Card>

            {/* Order Totals Summary */}
            <Card style={styles.summaryCard}>
              <Card.Content>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal:</Text>
                  <Text style={styles.summaryValue}>S/. {cart.subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>I.G.V. (18%):</Text>
                  <Text style={styles.summaryValue}>S/. {cart.igv.toFixed(2)}</Text>
                </View>
                {cart.discount > 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Descuento:</Text>
                    <Text style={[styles.summaryValue, { color: COLORS.error }]}>
                      - S/. {parseFloat(cart.discount).toFixed(2)}
                    </Text>
                  </View>
                )}
                <Divider style={styles.summaryDivider} />
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>TOTAL A COBRAR:</Text>
                  <Text style={styles.totalValue}>S/. {cart.total.toFixed(2)}</Text>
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
                  {posLoading ? 'Procesando...' : 'Completar Venta y Emitir Boleta'}
                </Button>
              </Card.Content>
            </Card>

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        /* HISTORY TAB */
        <View style={styles.flex1}>
          <View style={styles.historySearchBox}>
            <Searchbar
              placeholder="Buscar por cliente o comprobante..."
              value={historySearch}
              onChangeText={setHistorySearch}
              style={styles.historySearchBar}
              inputStyle={styles.searchInput}
              iconColor={COLORS.primary}
            />
          </View>

          <FlatList
            data={salesHistory}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <SaleCard
                sale={item}
                onViewReceipt={(s) => setSelectedReceipt(s)}
              />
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
    backgroundColor: '#F8F9FA',
  },
  flex1: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    marginHorizontal: 4,
    backgroundColor: '#F1F5F9',
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryLight,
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
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 6,
  },
  cartCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  posScroll: {
    flex: 1,
    padding: 14,
  },
  posSearchContainer: {
    marginBottom: 12,
  },
  posSearchBar: {
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  searchInput: {
    fontSize: 13,
  },
  catalogDropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 6,
    padding: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    maxHeight: 200,
  },
  catalogItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  catalogItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  catalogItemStock: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cartCard: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    elevation: 2,
  },
  cartContent: {
    padding: 14,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  clearCartText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.error,
  },
  emptyCartBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyCartText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyCartSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemInfo: {
    flex: 2,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  itemUnit: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 2,
  },
  stepperBtn: {
    margin: 0,
    width: 24,
    height: 24,
  },
  stepperQty: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    paddingHorizontal: 6,
  },
  itemLineTotal: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
    marginLeft: 10,
    minWidth: 60,
    textAlign: 'right',
  },
  deleteBtn: {
    margin: 0,
    marginLeft: 2,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  halfInput: {
    width: '48%',
  },
  paymentScroll: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  paymentChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  paymentChipActive: {
    backgroundColor: COLORS.primary,
  },
  paymentChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  paymentChipTextActive: {
    color: '#FFFFFF',
  },
  summaryCard: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  summaryDivider: {
    marginVertical: 8,
    backgroundColor: '#E2E8F0',
  },
  totalRow: {
    marginTop: 4,
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
  },
  processBtn: {
    borderRadius: 12,
  },
  processBtnContent: {
    paddingVertical: 8,
  },
  processBtnLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  bottomSpacer: {
    height: 40,
  },
  historySearchBox: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  historySearchBar: {
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    elevation: 0,
  },
  listContent: {
    paddingVertical: 10,
  },
});