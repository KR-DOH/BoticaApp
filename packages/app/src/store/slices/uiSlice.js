import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  toast: {
    visible: false,
    message: '',
    type: 'info', // 'success', 'error', 'info', 'warning'
  },
  activeModal: null, // modal id
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (state, action) => {
      state.toast = {
        visible: true,
        message: action.payload.message,
        type: action.payload.type || 'info',
      };
    },
    hideToast: (state) => {
      state.toast.visible = false;
    },
    openModal: (state, action) => {
      state.activeModal = action.payload;
    },
    closeModal: (state) => {
      state.activeModal = null;
    },
  },
});

export const { showToast, hideToast, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;
