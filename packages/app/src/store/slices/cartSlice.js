import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // [{ product, quantity, unitPrice, subtotal }]
  customerName: 'Público General',
  customerDocument: '',
  paymentMethod: 'Efectivo',
  discount: 0,
  subtotal: 0,
  igv: 0,
  total: 0,
};

const recalculateTotals = (state) => {
  const calculatedSubtotal = state.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const base = Math.max(0, calculatedSubtotal - (parseFloat(state.discount) || 0));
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
      const existingItem = state.items.find(i => i.product.id === product.id);

      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          existingItem.quantity += 1;
          existingItem.subtotal = existingItem.quantity * existingItem.unitPrice;
        }
      } else {
        const unitPrice = parseFloat(product.precio);
        state.items.push({
          product,
          quantity: 1,
          unitPrice,
          subtotal: unitPrice,
        });
      }
      recalculateTotals(state);
    },
    removeItem: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(i => i.product.id !== productId);
      recalculateTotals(state);
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find(i => i.product.id === productId);
      if (item) {
        const q = parseInt(quantity, 10);
        if (q <= 0) {
          state.items = state.items.filter(i => i.product.id !== productId);
        } else {
          item.quantity = Math.min(q, item.product.stock);
          item.subtotal = item.quantity * item.unitPrice;
        }
      }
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
    setDiscount: (state, action) => {
      state.discount = Math.max(0, parseFloat(action.payload) || 0);
      recalculateTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.customerName = 'Público General';
      state.customerDocument = '';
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
  setCustomer,
  setPaymentMethod,
  setDiscount,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
