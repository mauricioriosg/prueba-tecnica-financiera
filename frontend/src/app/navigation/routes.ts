import type { CheckoutState, Step } from '../store/checkout-store';

type FlowSnapshot = Pick<CheckoutState, 'product' | 'customer' | 'delivery' | 'payment' | 'result'>;

export const STEP_PATHS: Record<Step, string> = {
  product: '/',
  checkout: '/checkout',
  summary: '/summary',
  final: '/final',
};

function normalizePath(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

export function stepFromPath(pathname: string): Step {
  switch (normalizePath(pathname)) {
    case '/checkout':
      return 'checkout';
    case '/summary':
      return 'summary';
    case '/final':
      return 'final';
    default:
      return 'product';
  }
}

export function pathForStep(step: Step): string {
  return STEP_PATHS[step];
}

export function resolveStepForState(requestedStep: Step, state: FlowSnapshot): Step {
  const hasProduct = Boolean(state.product);
  const hasSummaryData = Boolean(hasProduct && state.customer && state.delivery && state.payment);
  const hasFinalData = Boolean(state.result);

  switch (requestedStep) {
    case 'product':
      return 'product';
    case 'checkout':
      return hasProduct ? 'checkout' : 'product';
    case 'summary':
      return hasSummaryData ? 'summary' : hasProduct ? 'checkout' : 'product';
    case 'final':
      return hasFinalData ? 'final' : hasSummaryData ? 'summary' : hasProduct ? 'checkout' : 'product';
    default:
      return 'product';
  }
}
