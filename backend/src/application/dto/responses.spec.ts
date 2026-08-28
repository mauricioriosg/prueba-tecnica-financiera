import { ProcessCheckoutResponse } from './process-checkout.response';
import { QuoteCheckoutResponse } from './quote-checkout.response';
import { ProductResponse } from './product.response';

describe('Response DTOs', () => {
  it('ProcessCheckoutResponse holds the assigned fields', () => {
    const response = new ProcessCheckoutResponse();
    response.transactionId = 'tx-1';
    response.status = 'APPROVED' as any;
    response.baseFee = 10000;
    response.deliveryFee = 5000;
    response.total = 15000;
    response.paymentReference = 'REF-1';
    expect(response.total).toBe(15000);
    expect(response.paymentReference).toBe('REF-1');
  });

  it('QuoteCheckoutResponse holds the assigned fields', () => {
    const response = new QuoteCheckoutResponse();
    response.productId = 'product-1';
    response.baseFee = 10000;
    response.deliveryFee = 5000;
    response.total = 15000;
    expect(response.total).toBe(15000);
  });

  it('ProductResponse holds the assigned fields', () => {
    const response = new ProductResponse();
    response.id = 'product-1';
    response.name = 'Producto Demo';
    response.description = 'Demo';
    response.price = 10000;
    response.stock = 5;
    expect(response.stock).toBe(5);
  });
});
