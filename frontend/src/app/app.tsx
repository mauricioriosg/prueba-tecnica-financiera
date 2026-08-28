import React, { useEffect, useRef } from 'react';
import { CheckoutStoreProvider, useCheckoutStore } from './store/checkout-store';
import { CheckoutPage } from './pages/checkout-page';
import { FinalStatusPage } from './pages/final-status-page';
import { ProductPage } from './pages/product-page';
import { SummaryPage } from './pages/summary-page';
import { pathForStep, resolveStepForState, stepFromPath } from './navigation/routes';

function Router() {
  const { step, product, customer, delivery, payment, result, setStep } = useCheckoutStore();
  const flowState = { product, customer, delivery, payment, result };
  const guardedStep = resolveStepForState(step, flowState);
  const latestRouteState = useRef({ step, flowState });

  useEffect(() => {
    latestRouteState.current = { step, flowState };
  }, [delivery, customer, payment, product, result, step]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const syncFromLocation = () => {
      const { step: currentStep, flowState: currentFlowState } = latestRouteState.current;
      const requestedStep = stepFromPath(window.location.pathname);
      const resolvedStep = resolveStepForState(requestedStep, currentFlowState);
      const targetPath = pathForStep(resolvedStep);

      if (window.location.pathname !== targetPath) {
        window.history.replaceState(window.history.state, '', targetPath);
      }

      if (currentStep !== resolvedStep) {
        setStep(resolvedStep);
      }
    };

    syncFromLocation();

    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, [setStep]);

  switch (guardedStep) {
    case 'checkout':
      return <CheckoutPage />;
    case 'summary':
      return <SummaryPage />;
    case 'final':
      return <FinalStatusPage />;
    case 'product':
    default:
      return <ProductPage />;
  }
}

function LockIcon() {
  return (
    <svg
      className="app-lock"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function App() {
  return (
    <CheckoutStoreProvider>
      <div className="app-shell">
        <header className="app-header">
          <span className="app-logo" aria-hidden="true">
            PF
          </span>
          <div className="app-brand">
            <h1>PruebaFinaciera</h1>
            <span className="app-badge">Entorno de pruebas</span>
          </div>
          <LockIcon />
        </header>
        <main className="app-main">
          <Router />
        </main>
      </div>
    </CheckoutStoreProvider>
  );
}
