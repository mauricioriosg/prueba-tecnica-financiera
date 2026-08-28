import React from 'react';
import { createSlice, configureStore, PayloadAction } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import { Product } from '../models/product';
import { ApiError } from '../models/api-error';
import { pathForStep } from '../navigation/routes';
import {
  CheckoutCustomer,
  CheckoutDelivery,
  CheckoutPayment,
  CheckoutResult,
  Quote,
} from '../models/checkout';

export type Step = 'product' | 'checkout' | 'summary' | 'final';

export interface CheckoutState {
  step: Step;
  product: Product | null;
  customer: CheckoutCustomer | null;
  delivery: CheckoutDelivery | null;
  payment: CheckoutPayment | null;
  result: CheckoutResult | null;
  quote: Quote | null;
  loading: boolean;
  error: ApiError | null;
}

const initialState: CheckoutState = {
  step: 'product',
  product: null,
  customer: null,
  delivery: null,
  payment: null,
  result: null,
  quote: null,
  loading: false,
  error: null,
};

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setStep(state, action: PayloadAction<Step>) {
      state.step = action.payload;
    },
    setProduct(state, action: PayloadAction<Product | null>) {
      state.product = action.payload;
    },
    setCustomer(state, action: PayloadAction<CheckoutCustomer | null>) {
      state.customer = action.payload;
    },
    setDelivery(state, action: PayloadAction<CheckoutDelivery | null>) {
      state.delivery = action.payload;
    },
    setPayment(state, action: PayloadAction<CheckoutPayment | null>) {
      state.payment = action.payload;
    },
    setResult(state, action: PayloadAction<CheckoutResult | null>) {
      state.result = action.payload;
    },
    setQuote(state, action: PayloadAction<Quote | null>) {
      state.quote = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<ApiError | null>) {
      state.error = action.payload;
    },
    reset(state) {
      state.product = null;
      state.customer = null;
      state.delivery = null;
      state.payment = null;
      state.result = null;
      state.quote = null;
      state.error = null;
      state.loading = false;
      state.step = 'product';
    },
  },
});

export const {
  setStep,
  setProduct,
  setCustomer,
  setDelivery,
  setPayment,
  setResult,
  setQuote,
  setLoading,
  setError,
  reset,
} = checkoutSlice.actions;

const STORAGE_KEY = 'pf-checkout-v1';

// Refresh recovery (spec §11): rehydrate non-sensitive state from localStorage.
// Card data (payment) is NEVER persisted (spec §15).
function loadPersisted(): Partial<CheckoutState> | undefined {
  if (typeof localStorage === 'undefined') {
    return undefined;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
    const parsed = JSON.parse(raw) as Partial<CheckoutState>;
    delete parsed.payment;
    delete parsed.loading;
    delete parsed.error;
    return parsed;
  } catch {
    return undefined;
  }
}

const persisted = loadPersisted();

export const store = configureStore({
  reducer: { checkout: checkoutSlice.reducer },
  preloadedState: persisted ? { checkout: { ...initialState, ...persisted } } : undefined,
});

store.subscribe(() => {
  try {
    const { payment: _payment, loading: _loading, error: _error, ...safe } = store.getState().checkout;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  } catch {
    // Ignore persistence errors (private mode, quota, etc.)
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
const useAppDispatch = () => useDispatch<AppDispatch>();

// Keeps the previous Context-based API so pages don't need to change.
export function useCheckoutStore() {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.checkout);

  const goToStep = (requestedStep: Step, options?: { replace?: boolean }) => {
    const targetPath = pathForStep(requestedStep);

    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      const method = options?.replace ? 'replaceState' : 'pushState';
      window.history[method](window.history.state, '', targetPath);
    }

    dispatch(setStep(requestedStep));
  };

  const resetFlow = () => {
    if (typeof window !== 'undefined' && window.location.pathname !== pathForStep('product')) {
      window.history.pushState(window.history.state, '', pathForStep('product'));
    }
    dispatch(reset());
  };

  return {
    ...state,
    setStep: (step: Step) => dispatch(setStep(step)),
    goToStep,
    setProduct: (product: Product | null) => dispatch(setProduct(product)),
    setCustomer: (customer: CheckoutCustomer | null) => dispatch(setCustomer(customer)),
    setDelivery: (delivery: CheckoutDelivery | null) => dispatch(setDelivery(delivery)),
    setPayment: (payment: CheckoutPayment | null) => dispatch(setPayment(payment)),
    setResult: (result: CheckoutResult | null) => dispatch(setResult(result)),
    setQuote: (quote: Quote | null) => dispatch(setQuote(quote)),
    setLoading: (loading: boolean) => dispatch(setLoading(loading)),
    setError: (error: ApiError | null) => dispatch(setError(error)),
    reset: resetFlow,
  };
}

export function CheckoutStoreProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}
