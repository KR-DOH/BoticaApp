import { createSlice } from '@reduxjs/toolkit';

export const getUnitMeta = (product, unidad = 'UNIDAD') => {
  const basePrice = parseFloat(product?.precio || 0);
  const baseCost = parseFloat(product?.costo || 0);
  const upb = parseInt(product?.unidades_por_blister, 10) || 0;
  const upc = parseInt(product?.unidades_por_caja, 10) || 0;

  if (unidad === 'BLISTER' && upb > 0) {
    const defaultPrice =
      product?.precio_blister !== null && product?.precio_blister !== undefined
        ? parseFloat(product.precio_blister)
        : parseFloat((basePrice * upb).toFixed(2));
    return {
      unidad: 'BLISTER',
      factor: upb,
      defaultPrice,
      cost: parseFloat((baseCost * upb).toFixed(2)),
    };
  }

  if (unidad === 'CAJA' && upc > 0) {
    const defaultPrice =
      product?.precio_caja !== null && product?.precio_caja !== undefined
        ? parseFloat(product.precio_caja)
        : parseFloat((basePrice * upc).toFixed(2));
    return {
      unidad: 'CAJA',
      factor: upc,
      defaultPrice,
      cost: parseFloat((baseCost * upc).toFixed(2)),
    };
  }

  return {
    unidad: 'UNIDAD',
    factor: 1,
    defaultPrice: basePrice,
    cost: baseCost,
  };
};

export const getAvailableUnits = (product) => {
  const units = ['UNIDAD'];
  if ((parseInt(product?.unidades_por_blister, 10) || 0) > 0) units.push('BLISTER');
  if ((parseInt(product?.unidades_por_caja, 10) || 0) > 0) units.push('CAJA');
  return units;
};

const initialState = {
  items: [], // [{ product, unidad, factor, quantity, originalUnitPrice, unitPrice, costForUnit, subtotal }]
  customerName: 'Cliente sin identificar',
  customerDocument: '',
  receiptType: 'Boleta', // 'Boleta' | 'Factura' | 'Nota de Venta'
  amountReceived: '',
  paymentMethod: 'Efectivo',
  discount: 0,
  subtotal: 0,
  igv: 0,
  total: 0,
};

const recalculateTotals = (state) => {
  const calculatedSubtotal = state.items.reduce(
    (sum, item) => sum + parseFloat(item.unitPrice || 0) * item.quantity,
    0
  );
  const clampedDiscount = Math.min(Math.max(0, parseFloat(state.discount) || 0), calculatedSubtotal);
  const base = Math.max(0, calculatedSubtotal - clampedDiscount);
  const calculatedIgv = parseFloat((base * 0.18).toFixed(2));
  const calculatedTotal = parseFloat((base + calculatedIgv).toFixed(2));

  state.subtotal = parseFloat(calculatedSubtotal.toFixed(2));
  state.igv = calculatedIgv;
  state.total = calculatedTotal;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const product = action.payload;
      const existingItem = state.items.find((i) => i.product.id === product.id);

      if (existingItem) {
        const nextQty = existingItem.quantity + 1;
        if (nextQty * existingItem.factor <= (product.stock || 0)) {
          existingItem.quantity = nextQty;
          existingItem.subtotal = parseFloat((existingItem.quantity * existingItem.unitPrice).toFixed(2));
        }
      } else {
        const meta = getUnitMeta(product, 'UNIDAD');
        if ((product.stock || 0) < meta.factor) return;
        state.items.push({
          product,
          unidad: meta.unidad,
          factor: meta.factor,
          quantity: 1,
          originalUnitPrice: meta.defaultPrice,
          unitPrice: meta.defaultPrice,
          costForUnit: meta.cost,
          subtotal: meta.defaultPrice,
        });
      }
      recalculateTotals(state);
    },
    removeItem: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((i) => i.product.id !== productId);
      recalculateTotals(state);
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((i) => i.product.id === productId);
      if (item) {
        const q = parseInt(quantity, 10);
        if (!Number.isFinite(q) || q <= 0) {
          state.items = state.items.filter((i) => i.product.id !== productId);
        } else {
          const maxQty = Math.max(1, Math.floor((item.product.stock || 0) / (item.factor || 1)));
          item.quantity = Math.min(q, maxQty);
          item.subtotal = parseFloat((item.quantity * item.unitPrice).toFixed(2));
        }
      }
      recalculateTotals(state);
    },
    updateItemUnit: (state, action) => {
      const { productId, unidad } = action.payload;
      const item = state.items.find((i) => i.product.id === productId);
      if (!item) return;
      const meta = getUnitMeta(item.product, unidad);
      item.unidad = meta.unidad;
      item.factor = meta.factor;
      item.originalUnitPrice = meta.defaultPrice;
      item.unitPrice = meta.defaultPrice;
      item.costForUnit = meta.cost;
      const maxQty = Math.floor((item.product.stock || 0) / meta.factor);
      if (maxQty >= 1) {
        item.quantity = Math.min(item.quantity, maxQty);
      }
      item.subtotal = parseFloat((item.quantity * item.unitPrice).toFixed(2));
      recalculateTotals(state);
    },
    updateItemPrice: (state, action) => {
      const { productId, unitPrice } = action.payload;
      const item = state.items.find((i) => i.product.id === productId);
      if (!item) return;
      const parsed = parseFloat(unitPrice);
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100000) return;
      item.unitPrice = parseFloat(parsed.toFixed(2));
      item.subtotal = parseFloat((item.quantity * item.unitPrice).toFixed(2));
      recalculateTotals(state);
    },
    restoreItemPrice: (state, action) => {
      const productId = action.payload;
      const item = state.items.find((i) => i.product.id === productId);
      if (!item) return;
      item.unitPrice = item.originalUnitPrice;
      item.subtotal = parseFloat((item.quantity * item.unitPrice).toFixed(2));
      recalculateTotals(state);
    },
    setCustomer: (state, action) => {
      const { name, document } = action.payload;
      if (name !== undefined) state.customerName = name;
      if (document !== undefined) state.customerDocument = document;
    },
    setPaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
    },
    setReceiptType: (state, action) => {
      state.receiptType = action.payload;
    },
    setAmountReceived: (state, action) => {
      state.amountReceived = action.payload;
    },
    setDiscount: (state, action) => {
      state.discount = Math.max(0, parseFloat(action.payload) || 0);
      recalculateTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.customerName = 'Cliente sin identificar';
      state.customerDocument = '';
      state.receiptType = 'Boleta';
      state.amountReceived = '';
      state.paymentMethod = 'Efectivo';
      state.discount = 0;
      state.subtotal = 0;
      state.igv = 0;
      state.total = 0;
    },
  },
});

export const {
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
} = cartSlice.actions;

export default cartSlice.reducer;
