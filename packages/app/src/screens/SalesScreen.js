import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
import { ShoppingCart, ClipboardList, Trash2, Minus, Plus, RotateCcw, AlertTriangle, Package } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import {
  addItem,
  removeItem,
  updateQuantity,
  updateItemUnit,
  updateItemPrice,
  restoreItemPrice,
  setCustomer,
  setPaymentMethod,
  setReceiptType,
  setAmountReceived,
  setDiscount,
  clearCart,
  getAvailableUnits,
} from '../store/slices/cartSlice';
import SaleCard from '../components/SaleCard';
import ReceiptModal from '../components/ReceiptModal';
import EmptyState from '../components/EmptyState';
import PaginationBar from '../components/PaginationBar';
import PosProductThumb from '../components/PosProductThumb';
import PosShortcutsHelp from '../components/PosShortcutsHelp';
import usePosHotkeys from '../hooks/usePosHotkeys';
import { salesService, productsService } from '../services/api';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../constants';

const PAYMENT_METHODS = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];
const RECEIPT_TYPES = ['Boleta', 'Factura', 'Nota de Venta'];
const HISTORY_TYPE_FILTERS = ['Todos', 'Boleta', 'Factura', 'Nota de Venta'];
const HISTORY_PAGE_SIZE = 12;

export default function SalesScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'history'
  const [helpVisible, setHelpVisible] = useState(false);

  // POS State from Redux
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  // Search & Catalog dropdown state
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [highlightedSearchIdx, setHighlightedSearchIdx] = useState(0);
  const [searchLoading, setSearchLoading] = useState(false);
  const [posSubmitting, setPosSubmitting] = useState(false);

  // Cart keyboard selection & inline price editing
  const [selectedCartIdx, setSelectedCartIdx] = useState(0);
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');

  // History State (server-side pagination + filters)
  const [salesHistory, setSalesHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyTypeFilter, setHistoryTypeFilter] = useState('Todos');
  const [historyPaymentFilter, setHistoryPaymentFilter] = useState('Todos');
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Receipt Modal
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Feedback banner for web-safe notifications
  const [feedback, setFeedback] = useState(null);

  // Refs for hotkey focus
  const searchInputRef = useRef(null);
  const discountInputRef = useRef(null);
  const receivedInputRef = useRef(null);

  const notify = useCallback((type, text) => {
    setFeedback({ type, text });
    if (Platform.OS !== 'web') {
      Alert.alert(type === 'error' ? 'Atención' : 'Listo', text);
    }
  }, []);

  // Debounced catalog search (~250ms)
  useEffect(() => {
    if (activeTab !== 'pos') return undefined;
    const term = catalogSearch.trim();
    if (!term) {
      setCatalogProducts([]);
      setHighlightedSearchIdx(0);
      return undefined;
    }

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await productsService.getAll({ search: term, limit: 12 });
        if (res.success) {
          setCatalogProducts(res.products || []);
          setHighlightedSearchIdx(0);
        }
      } catch (err) {
        console.error('Error buscando productos en POS:', err);
      } finally {
        setSearchLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [catalogSearch, activeTab]);

  // Load sales history with server-side pagination + filters
  const loadSalesHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const params = {
        page: historyPage,
        limit: HISTORY_PAGE_SIZE,
      };
      if (historySearch.trim()) params.search = historySearch.trim();
      if (historyTypeFilter !== 'Todos') params.tipo_comprobante = historyTypeFilter;
      if (historyPaymentFilter !== 'Todos') params.metodo_pago = historyPaymentFilter;

      const res = await salesService.getAll(params);
      if (res.success) {
        setSalesHistory(res.sales || []);
        setHistoryTotal(res.total || 0);
        setHistoryTotalPages(res.totalPages || 1);
      }
    } catch (err) {
      console.error('Error loading sales history:', err);
      notify('error', err?.message || 'No se pudo cargar el historial de ventas.');
    } finally {
      setHistoryLoading(false);
      setRefreshing(false);
    }
  }, [historyPage, historySearch, historyTypeFilter, historyPaymentFilter, notify]);

  useEffect(() => {
    if (activeTab === 'history') {
      loadSalesHistory();
    }
  }, [activeTab, loadSalesHistory]);

  // Keep selected cart index within bounds
  useEffect(() => {
    if (cart.items.length === 0) {
      setSelectedCartIdx(0);
    } else if (selectedCartIdx >= cart.items.length) {
      setSelectedCartIdx(cart.items.length - 1);
    }
  }, [cart.items.length, selectedCartIdx]);

  const handleAddProduct = useCallback(
    (product) => {
      if ((product.stock || 0) <= 0) {
        notify('error', `"${product.nombre}" no tiene stock disponible.`);
        return;
      }
      dispatch(addItem(product));
      setCatalogSearch('');
      setCatalogProducts([]);
      setHighlightedSearchIdx(0);
      setFeedback(null);
    },
    [dispatch, notify]
  );

  const commitPriceEdit = useCallback(
    (productId) => {
      const parsed = parseFloat(priceDraft);
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100000) {
        notify('error', 'Ingrese un precio válido mayor a 0.');
        return;
      }
      dispatch(updateItemPrice({ productId, unitPrice: parsed }));
      setEditingPriceId(null);
      setPriceDraft('');
    },
    [priceDraft, dispatch, notify]
  );

  // Complete Sale transaction
  const handleProcessSale = useCallback(async () => {
    if (cart.items.length === 0) {
      notify('error', 'Agregue al menos un medicamento a la venta.');
      return;
    }

    if (cart.receiptType === 'Factura') {
      const cleanRuc = String(cart.customerDocument || '').trim();
      if (!/^\d{11}$/.test(cleanRuc)) {
        notify('error', 'Para emitir Factura Electrónica ingrese un RUC válido de 11 dígitos.');
        return;
      }
      if (!String(cart.customerName || '').trim() || cart.customerName === 'Cliente sin identificar') {
        notify('error', 'Ingrese el nombre o razón social del cliente para la Factura.');
        return;
      }
    }

    try {
      setPosSubmitting(true);
      setFeedback(null);
      const parsedReceived = parseFloat(cart.amountReceived);
      const salePayload = {
        cliente_nombre: cart.customerName || 'Cliente sin identificar',
        cliente_documento: cart.customerDocument || null,
        tipo_comprobante: cart.receiptType || 'Boleta',
        metodo_pago: cart.paymentMethod,
        monto_recibido:
          Number.isFinite(parsedReceived) && parsedReceived >= cart.total
            ? parsedReceived
            : cart.total,
        descuento: cart.discount,
        items: cart.items.map((i) => ({
          producto_id: i.product.id,
          cantidad: i.quantity,
          unidad: i.unidad || 'UNIDAD',
          precio_unitario: parseFloat(i.unitPrice),
        })),
      };

      const res = await salesService.create(salePayload);
      if (res.success && res.sale) {
        dispatch(clearCart());
        setEditingPriceId(null);
        setPriceDraft('');
        setSelectedReceipt(res.sale);
        notify('success', `Comprobante ${res.sale.numero_comprobante} emitido correctamente.`);
      }
    } catch (err) {
      notify('error', err.message || 'No se pudo completar la transacción.');
    } finally {
      setPosSubmitting(false);
    }
  }, [cart, dispatch, notify]);

  // Barcode / Enter direct select
  const handleSearchSelect = useCallback(() => {
    if (catalogProducts.length === 0) return;
    const trimmed = catalogSearch.trim();
    const exactBarcode = catalogProducts.find((p) => String(p.codigo_barra || '').trim() === trimmed);
    const chosen = exactBarcode || catalogProducts[highlightedSearchIdx] || catalogProducts[0];
    if (chosen) handleAddProduct(chosen);
  }, [catalogProducts, catalogSearch, highlightedSearchIdx, handleAddProduct]);

  const isSearchDropdownOpen = catalogSearch.trim().length > 0 && catalogProducts.length > 0;

  // Global keyboard shortcuts (web)
  const hotkeyHandlers = useMemo(
    () => ({
      isSearchDropdownOpen,
      isSearchFocused,
      onToggleHelp: () => setHelpVisible((prev) => !prev),
      onFocusSearch: () => {
        if (activeTab !== 'pos') setActiveTab('pos');
        setTimeout(() => searchInputRef.current?.focus?.(), 20);
      },
      onSearchNext: () =>
        setHighlightedSearchIdx((prev) => (catalogProducts.length ? (prev + 1) % catalogProducts.length : 0)),
      onSearchPrev: () =>
        setHighlightedSearchIdx((prev) =>
          catalogProducts.length ? (prev - 1 + catalogProducts.length) % catalogProducts.length : 0
        ),
      onSearchSelect: handleSearchSelect,
      onEscape: () => {
        if (helpVisible) {
          setHelpVisible(false);
        } else if (editingPriceId !== null) {
          setEditingPriceId(null);
          setPriceDraft('');
        } else if (catalogSearch.length > 0) {
          setCatalogSearch('');
          setCatalogProducts([]);
        }
      },
      onCartNext: () =>
        setSelectedCartIdx((prev) => (cart.items.length ? (prev + 1) % cart.items.length : 0)),
      onCartPrev: () =>
        setSelectedCartIdx((prev) =>
          cart.items.length ? (prev - 1 + cart.items.length) % cart.items.length : 0
        ),
      onQtyInc: () => {
        const line = cart.items[selectedCartIdx];
        if (line) {
          dispatch(updateQuantity({ productId: line.product.id, quantity: line.quantity + 1 }));
        }
      },
      onQtyDec: () => {
        const line = cart.items[selectedCartIdx];
        if (line) {
          dispatch(updateQuantity({ productId: line.product.id, quantity: line.quantity - 1 }));
        }
      },
      onCycleUnit: () => {
        const line = cart.items[selectedCartIdx];
        if (!line) return;
        const units = getAvailableUnits(line.product);
        if (units.length <= 1) return;
        const nextIdx = (units.indexOf(line.unidad) + 1) % units.length;
        dispatch(updateItemUnit({ productId: line.product.id, unidad: units[nextIdx] }));
      },
      onEditPrice: () => {
        const line = cart.items[selectedCartIdx];
        if (!line) return;
        setEditingPriceId(line.product.id);
        setPriceDraft(String(line.unitPrice));
      },
      onRemoveLine: () => {
        const line = cart.items[selectedCartIdx];
        if (line) dispatch(removeItem(line.product.id));
      },
      onCycleReceiptType: () => {
        const nextIdx = (RECEIPT_TYPES.indexOf(cart.receiptType) + 1) % RECEIPT_TYPES.length;
        dispatch(setReceiptType(RECEIPT_TYPES[nextIdx]));
      },
      onCyclePaymentMethod: () => {
        const nextIdx = (PAYMENT_METHODS.indexOf(cart.paymentMethod) + 1) % PAYMENT_METHODS.length;
        dispatch(setPaymentMethod(PAYMENT_METHODS[nextIdx]));
      },
      onFocusDiscount: () => discountInputRef.current?.focus?.(),
      onFocusReceived: () => receivedInputRef.current?.focus?.(),
      onSubmitSale: handleProcessSale,
    }),
    [
      activeTab,
      catalogProducts,
      catalogSearch,
      cart.items,
      cart.receiptType,
      cart.paymentMethod,
      dispatch,
      editingPriceId,
      handleProcessSale,
      handleSearchSelect,
      helpVisible,
      isSearchDropdownOpen,
      isSearchFocused,
      selectedCartIdx,
    ]
  );

  usePosHotkeys(hotkeyHandlers, activeTab === 'pos');

  const estimatedChange =
    parseFloat(cart.amountReceived) >= cart.total
      ? parseFloat(cart.amountReceived) - cart.total
      : 0;

  // Left Column: Search + Cart Lines
  const renderSearchAndCart = () => (
    <View style={[styles.leftCol, isWide && styles.leftColWide]}>
      {/* Quick Add Search with thumbnails */}
      <View style={styles.searchSection}>
        <Searchbar
          ref={searchInputRef}
          placeholder="Buscar medicamento o código de barras (F2)..."
          value={catalogSearch}
          onChangeText={setCatalogSearch}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
          onSubmitEditing={handleSearchSelect}
          style={styles.posSearchBar}
          inputStyle={styles.searchInput}
          iconColor={COLORS.primary}
        />

        {catalogSearch.trim().length > 0 && (
          <View style={styles.catalogDropdown}>
            {searchLoading ? (
              <Text style={styles.dropdownEmpty}>Buscando productos...</Text>
            ) : catalogProducts.length === 0 ? (
              <Text style={styles.dropdownEmpty}>
                No se encontraron medicamentos para "{catalogSearch.trim()}".
              </Text>
            ) : (
              catalogProducts.map((p, idx) => {
                const isHighlighted = idx === highlightedSearchIdx;
                const outOfStock = (p.stock || 0) <= 0;
                return (
                  <TouchableOpacity
                    key={p.id}
                    style={[
                      styles.catalogItem,
                      isHighlighted && styles.catalogItemActive,
                      outOfStock && styles.catalogItemDisabled,
                    ]}
                    onPress={() => handleAddProduct(p)}
                    disabled={outOfStock}
                    accessibilityRole="button"
                    accessibilityLabel={`Agregar ${p.nombre}`}
                  >
                    <PosProductThumb uri={p.imagen_url} size={46} />
                    <View style={styles.catalogInfo}>
                      <Text style={styles.catalogItemName} numberOfLines={1}>
                        {p.nombre}
                      </Text>
                      <View style={styles.catalogMetaRow}>
                        <Text style={styles.catalogItemStock}>
                          Stock: {p.stock} unid.
                        </Text>
                        <Text style={styles.catalogItemPrice}>
                          S/ {parseFloat(p.precio || 0).toFixed(2)}
                        </Text>
                        {p.requiere_receta && (
                          <View style={styles.rxTag}>
                            <Text style={styles.rxTagText}>Receta</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={styles.addBtnCircle}>
                      <Plus size={18} color={COLORS.surface} strokeWidth={2.5} />
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}
      </View>

      {/* Cart Items */}
      <View style={styles.surfaceCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderTitleRow}>
            <Package size={18} color={COLORS.primary} strokeWidth={2.2} />
            <Text style={styles.cardTitle}>
              Detalle de la Venta ({cart.items.length})
            </Text>
          </View>
          {cart.items.length > 0 && (
            <TouchableOpacity
              onPress={() => dispatch(clearCart())}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Vaciar carrito"
            >
              <Text style={styles.clearCartText}>Vaciar</Text>
            </TouchableOpacity>
          )}
        </View>

        {cart.items.length === 0 ? (
          <View style={styles.emptyCartBox}>
            <ShoppingCart size={36} color={COLORS.textMuted} strokeWidth={1.6} />
            <Text style={styles.emptyCartText}>No hay productos en la caja</Text>
            <Text style={styles.emptyCartSub}>
              Presione F2 para buscar o escanear un código de barras.
            </Text>
          </View>
        ) : (
          cart.items.map((item, idx) => {
            const isSelected = idx === selectedCartIdx;
            const availableUnits = getAvailableUnits(item.product);
            const isEditingPrice = editingPriceId === item.product.id;
            const isCustomPrice = Math.abs(item.unitPrice - item.originalUnitPrice) > 0.001;
            const isBelowCost = item.costForUnit > 0 && item.unitPrice < item.costForUnit;
            const maxQty = Math.max(1, Math.floor((item.product.stock || 0) / (item.factor || 1)));

            return (
              <TouchableOpacity
                key={item.product.id}
                activeOpacity={0.95}
                onPress={() => setSelectedCartIdx(idx)}
                style={[styles.cartRow, isSelected && styles.cartRowSelected]}
              >
                <View style={styles.cartRowTop}>
                  <PosProductThumb uri={item.product.imagen_url} size={48} />
                  <View style={styles.cartItemInfo}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {item.product.nombre}
                    </Text>
                    <Text style={styles.itemStockHint}>
                      Stock: {item.product.stock} base · Factor x{item.factor}
                    </Text>
                  </View>
                  <Text style={styles.itemLineTotal}>
                    S/ {parseFloat(item.subtotal || 0).toFixed(2)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => dispatch(removeItem(item.product.id))}
                    style={styles.deleteBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Quitar ${item.product.nombre}`}
                  >
                    <Trash2 size={18} color={COLORS.error} strokeWidth={2} />
                  </TouchableOpacity>
                </View>

                {/* Controls: Unit selector | Qty stepper | Editable price */}
                <View style={styles.cartControlsRow}>
                  <View style={styles.unitChips}>
                    {availableUnits.map((unit) => {
                      const active = item.unidad === unit;
                      return (
                        <TouchableOpacity
                          key={unit}
                          style={[styles.unitChip, active && styles.unitChipActive]}
                          onPress={() =>
                            dispatch(updateItemUnit({ productId: item.product.id, unidad: unit }))
                          }
                          accessibilityRole="radio"
                          accessibilityState={{ selected: active }}
                        >
                          <Text style={[styles.unitChipText, active && styles.unitChipTextActive]}>
                            {unit}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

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
                      accessibilityLabel="Disminuir cantidad"
                    >
                      <Minus size={15} color={COLORS.text} strokeWidth={2.5} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={[styles.stepperBtn, item.quantity >= maxQty && styles.stepperBtnDisabled]}
                      disabled={item.quantity >= maxQty}
                      onPress={() =>
                        dispatch(
                          updateQuantity({
                            productId: item.product.id,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Aumentar cantidad"
                    >
                      <Plus size={15} color={COLORS.text} strokeWidth={2.5} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Inline price edit row */}
                <View style={styles.priceRow}>
                  {isEditingPrice ? (
                    <View style={styles.priceEditWrap}>
                      <TextInput
                        label="Precio (S/)"
                        value={priceDraft}
                        onChangeText={setPriceDraft}
                        keyboardType="numeric"
                        mode="outlined"
                        dense
                        autoFocus
                        onSubmitEditing={() => commitPriceEdit(item.product.id)}
                        style={styles.priceInput}
                      />
                      <Button
                        mode="contained"
                        compact
                        buttonColor={COLORS.primary}
                        onPress={() => commitPriceEdit(item.product.id)}
                      >
                        Aplicar
                      </Button>
                      <Button
                        mode="text"
                        compact
                        onPress={() => {
                          setEditingPriceId(null);
                          setPriceDraft('');
                        }}
                      >
                        Cancelar
                      </Button>
                    </View>
                  ) : (
                    <View style={styles.priceViewWrap}>
                      <TouchableOpacity
                        style={styles.priceTouch}
                        onPress={() => {
                          setEditingPriceId(item.product.id);
                          setPriceDraft(String(item.unitPrice));
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Editar precio de ${item.product.nombre}`}
                      >
                        <Text style={styles.priceCurrent}>
                          P.U.: S/ {parseFloat(item.unitPrice).toFixed(2)}
                        </Text>
                        {isCustomPrice && (
                          <Text style={styles.priceOriginal}>
                            S/ {parseFloat(item.originalUnitPrice).toFixed(2)}
                          </Text>
                        )}
                        <Text style={styles.priceEditHint}>Editar (F4)</Text>
                      </TouchableOpacity>

                      {isCustomPrice && (
                        <TouchableOpacity
                          style={styles.restoreBtn}
                          onPress={() => dispatch(restoreItemPrice(item.product.id))}
                          accessibilityRole="button"
                          accessibilityLabel="Restaurar precio original"
                        >
                          <RotateCcw size={13} color={COLORS.secondary} />
                          <Text style={styles.restoreText}>Restaurar</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>

                {isBelowCost && (
                  <View style={styles.costWarning}>
                    <AlertTriangle size={14} color={COLORS.warning} />
                    <Text style={styles.costWarningText}>
                      Precio bajo el costo estimado (S/ {parseFloat(item.costForUnit).toFixed(2)}). Puede continuar si está autorizado.
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </View>
  );

  // Right Column: SUNAT Receipt, Customer, Payment, Totals & Submit
  const renderCheckoutPanel = () => (
    <View style={[styles.rightCol, isWide && styles.rightColWide]}>
      <View style={styles.surfaceCard}>
        <Text style={styles.sectionHeading}>Tipo de Comprobante (F6)</Text>
        <View style={styles.chipWrap}>
          {RECEIPT_TYPES.map((type) => {
            const isSelected = cart.receiptType === type;
            return (
              <TouchableOpacity
                key={type}
                style={[styles.selectChip, isSelected && styles.selectChipActive]}
                onPress={() => dispatch(setReceiptType(type))}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={[styles.selectChipText, isSelected && styles.selectChipTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionHeading}>Datos del Cliente</Text>
        <View style={styles.formRow}>
          <TextInput
            label={cart.receiptType === 'Factura' ? 'Razón Social *' : 'Nombre del Cliente'}
            value={cart.customerName}
            onChangeText={(val) => dispatch(setCustomer({ name: val }))}
            mode="outlined"
            dense
            style={[styles.input, styles.halfInput]}
          />
          <TextInput
            label={cart.receiptType === 'Factura' ? 'RUC (11 dígitos) *' : 'DNI / RUC'}
            value={cart.customerDocument}
            onChangeText={(val) => dispatch(setCustomer({ document: val }))}
            mode="outlined"
            dense
            keyboardType="numeric"
            maxLength={11}
            style={[styles.input, styles.halfInput]}
          />
        </View>

        <Text style={styles.sectionHeading}>Método de Pago (F7)</Text>
        <View style={styles.chipWrap}>
          {PAYMENT_METHODS.map((method) => {
            const isSelected = cart.paymentMethod === method;
            return (
              <TouchableOpacity
                key={method}
                style={[styles.selectChip, isSelected && styles.selectChipActive]}
                onPress={() => dispatch(setPaymentMethod(method))}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={[styles.selectChipText, isSelected && styles.selectChipTextActive]}>
                  {method}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.formRow}>
          <TextInput
            ref={discountInputRef}
            label="Descuento (S/) [F8]"
            value={String(cart.discount || '')}
            onChangeText={(val) => dispatch(setDiscount(val))}
            keyboardType="numeric"
            mode="outlined"
            dense
            placeholder="0.00"
            style={[styles.input, styles.halfInput]}
          />
          <TextInput
            ref={receivedInputRef}
            label="Recibido (S/) [F9]"
            value={String(cart.amountReceived || '')}
            onChangeText={(val) => dispatch(setAmountReceived(val))}
            keyboardType="numeric"
            mode="outlined"
            dense
            placeholder={cart.total.toFixed(2)}
            style={[styles.input, styles.halfInput]}
          />
        </View>

        <Divider style={styles.summaryDivider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>OP. GRAVADA (Subtotal)</Text>
          <Text style={styles.summaryValue}>S/ {cart.subtotal.toFixed(2)}</Text>
        </View>
        {cart.discount > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Descuento</Text>
            <Text style={[styles.summaryValue, { color: COLORS.error }]}>
              - S/ {parseFloat(cart.discount).toFixed(2)}
            </Text>
          </View>
        )}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>IGV (18%)</Text>
          <Text style={styles.summaryValue}>S/ {cart.igv.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Vuelto estimado</Text>
          <Text style={styles.summaryValue}>S/ {estimatedChange.toFixed(2)}</Text>
        </View>

        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>TOTAL A COBRAR</Text>
          <Text style={styles.totalValue}>S/ {cart.total.toFixed(2)}</Text>
        </View>

        <Button
          mode="contained"
          onPress={handleProcessSale}
          loading={posSubmitting}
          disabled={posSubmitting || cart.items.length === 0}
          buttonColor={COLORS.primary}
          style={styles.processBtn}
          contentStyle={styles.processBtnContent}
          labelStyle={styles.processBtnLabel}
        >
          {posSubmitting ? 'Procesando...' : 'Cobrar y Emitir (F10)'}
        </Button>
      </View>
    </View>
  );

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
          <ShoppingCart
            size={18}
            color={activeTab === 'pos' ? COLORS.primary : COLORS.textSecondary}
            strokeWidth={2.2}
          />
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
          <ClipboardList
            size={18}
            color={activeTab === 'history' ? COLORS.primary : COLORS.textSecondary}
            strokeWidth={2.2}
          />
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
            Historial de Ventas
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'pos' && (
        <PosShortcutsHelp
          visible={helpVisible}
          onClose={() => setHelpVisible(false)}
          onOpen={() => setHelpVisible(true)}
        />
      )}

      {feedback && (
        <View
          style={[
            styles.feedbackBanner,
            feedback.type === 'error' ? styles.feedbackError : styles.feedbackSuccess,
          ]}
        >
          <Text
            style={[
              styles.feedbackText,
              { color: feedback.type === 'error' ? COLORS.error : COLORS.primaryDark },
            ]}
          >
            {feedback.text}
          </Text>
          <TouchableOpacity onPress={() => setFeedback(null)}>
            <Text style={styles.feedbackClose}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* POS TAB */}
      {activeTab === 'pos' ? (
        <KeyboardAvoidingView
          style={styles.flex1}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={[styles.posContent, isWide && styles.posContentWide]}
            showsVerticalScrollIndicator={false}
          >
            {renderSearchAndCart()}
            {renderCheckoutPanel()}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        /* HISTORY TAB (server-side pagination + filters) */
        <View style={styles.flex1}>
          <View style={styles.historyFilters}>
            <Searchbar
              placeholder="Buscar por comprobante, cliente o RUC/DNI..."
              value={historySearch}
              onChangeText={(val) => {
                setHistorySearch(val);
                setHistoryPage(1);
              }}
              style={styles.posSearchBar}
              inputStyle={styles.searchInput}
              iconColor={COLORS.primary}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipsRow}
            >
              {HISTORY_TYPE_FILTERS.map((t) => {
                const active = historyTypeFilter === t;
                return (
                  <TouchableOpacity
                    key={`t-${t}`}
                    style={[styles.selectChip, active && styles.selectChipActive]}
                    onPress={() => {
                      setHistoryTypeFilter(t);
                      setHistoryPage(1);
                    }}
                  >
                    <Text style={[styles.selectChipText, active && styles.selectChipTextActive]}>
                      {t}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <View style={styles.filterSep} />
              {['Todos', ...PAYMENT_METHODS].map((m) => {
                const active = historyPaymentFilter === m;
                return (
                  <TouchableOpacity
                    key={`m-${m}`}
                    style={[styles.selectChip, active && styles.selectChipSecondary]}
                    onPress={() => {
                      setHistoryPaymentFilter(m);
                      setHistoryPage(1);
                    }}
                  >
                    <Text
                      style={[
                        styles.selectChipText,
                        active && styles.selectChipSecondaryText,
                      ]}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <FlatList
            data={salesHistory}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <SaleCard sale={item} onViewReceipt={(s) => setSelectedReceipt(s)} />
            )}
            contentContainerStyle={styles.historyList}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadSalesHistory();
                }}
                colors={[COLORS.primary]}
              />
            }
            ListEmptyComponent={
              !historyLoading ? (
                <EmptyState
                  icon="receipt"
                  title="Sin comprobantes registrados"
                  description="No se encontraron ventas con los filtros actuales."
                />
              ) : null
            }
            ListFooterComponent={
              <PaginationBar
                page={historyPage}
                totalPages={historyTotalPages}
                totalItems={historyTotal}
                itemLabel="comprobantes"
                onPageChange={setHistoryPage}
              />
            }
          />
        </View>
      )}

      <ReceiptModal
        visible={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        sale={selectedReceipt}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex1: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    paddingHorizontal: 10,
  },
  tabBtnActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.primary },
  cartCountBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  cartCountText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  feedbackError: { backgroundColor: COLORS.errorLight, borderBottomColor: COLORS.error },
  feedbackSuccess: { backgroundColor: COLORS.successLight, borderBottomColor: COLORS.success },
  feedbackText: { flex: 1, fontSize: 13, fontWeight: '600', paddingRight: 10 },
  feedbackClose: { fontSize: 12, fontWeight: '800', color: COLORS.text },
  posContent: { padding: SPACING.md, gap: SPACING.md, paddingBottom: 32 },
  posContentWide: { flexDirection: 'row', alignItems: 'flex-start' },
  leftCol: { width: '100%', gap: SPACING.md },
  leftColWide: { flex: 1.4 },
  rightCol: { width: '100%' },
  rightColWide: { flex: 1, maxWidth: 440 },
  searchSection: { zIndex: 20 },
  posSearchBar: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    elevation: 0,
  },
  searchInput: { fontSize: 14, color: COLORS.text },
  catalogDropdown: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    maxHeight: 340,
    overflow: 'hidden',
  },
  dropdownEmpty: {
    padding: 14,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  catalogItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceVariant,
    minHeight: 60,
  },
  catalogItemActive: { backgroundColor: COLORS.primaryLight },
  catalogItemDisabled: { opacity: 0.5 },
  catalogInfo: { flex: 1 },
  catalogItemName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  catalogMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  catalogItemStock: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  catalogItemPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  rxTag: {
    backgroundColor: COLORS.secondaryLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  rxTagText: { fontSize: 10, fontWeight: '700', color: COLORS.secondary },
  addBtnCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surfaceCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeaderTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  clearBtn: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 8 },
  clearCartText: { fontSize: 12, fontWeight: '700', color: COLORS.error },
  emptyCartBox: { alignItems: 'center', paddingVertical: 32, gap: 6 },
  emptyCartText: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  emptyCartSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center' },
  cartRow: {
    borderWidth: 1,
    borderColor: COLORS.surfaceVariant,
    borderRadius: BORDER_RADIUS.sm + 2,
    padding: 10,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
  },
  cartRowSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F8FDF9',
  },
  cartRowTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cartItemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  itemStockHint: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  itemLineTotal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    minWidth: 38,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  cartControlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
  },
  unitChips: { flexDirection: 'row', gap: 6 },
  unitChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: COLORS.surface,
    minHeight: 32,
    justifyContent: 'center',
  },
  unitChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  unitChipText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  unitChipTextActive: { color: COLORS.primaryDark },
  stepperContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnDisabled: { opacity: 0.4 },
  qtyText: {
    minWidth: 26,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  priceRow: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.surfaceVariant },
  priceViewWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  priceTouch: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 30 },
  priceCurrent: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  priceOriginal: {
    fontSize: 11,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  priceEditHint: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  restoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, backgroundColor: COLORS.secondaryLight },
  restoreText: { fontSize: 11, fontWeight: '700', color: COLORS.secondary },
  priceEditWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  priceInput: { width: 120, backgroundColor: COLORS.surface },
  costWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: COLORS.warningLight,
  },
  costWarningText: { flex: 1, fontSize: 11, fontWeight: '600', color: COLORS.warning },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 10,
    marginBottom: 8,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  selectChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  selectChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  selectChipTextActive: { color: '#FFFFFF' },
  selectChipSecondary: { backgroundColor: COLORS.secondaryLight, borderColor: COLORS.secondary },
  selectChipSecondaryText: { color: COLORS.secondaryDark },
  formRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  input: { backgroundColor: COLORS.surface, fontSize: 13 },
  halfInput: { flex: 1 },
  summaryDivider: { marginVertical: 12, backgroundColor: COLORS.border },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  summaryLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  summaryValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  totalRow: { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  totalValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  processBtn: { marginTop: 14, borderRadius: 10 },
  processBtnContent: { minHeight: 48 },
  processBtnLabel: { fontSize: 15, fontWeight: '800' },
  historyFilters: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  filterChipsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  filterSep: { width: 1, height: 24, backgroundColor: COLORS.border, marginHorizontal: 4 },
  historyList: { padding: SPACING.md, paddingBottom: 32 },
});
