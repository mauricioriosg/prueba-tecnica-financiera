import { QuoteCheckoutUseCase } from './quote-checkout.use-case';
import { Product } from '../../domain/entities/product.entity';
import { FeePolicy } from '../../domain/ports/fee-policy.port';
import { ApplicationError } from '../errors/application.error';

const makeProduct = (overrides: Partial<{ stock: number; price: number }> = {}) =>
  new Product({
    id: 'product-1',
    name: 'Producto Demo',
    description: 'Demo',
    price: overrides.price ?? 10000,
    stock: overrides.stock ?? 5,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

const makeFeePolicy = (): FeePolicy => ({
  calculate: ({ price }) => ({ baseFee: price, deliveryFee: 5000 }),
});

describe('QuoteCheckoutUseCase', () => {
  it('returns baseFee, deliveryFee and total for an in-stock product', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue(makeProduct()),
    } as any;
    const useCase = new QuoteCheckoutUseCase(productRepository, makeFeePolicy());

    const result = await useCase.execute({ productId: 'product-1' });

    expect(result.productId).toBe('product-1');
    expect(result.baseFee).toBe(10000);
    expect(result.deliveryFee).toBe(5000);
    expect(result.total).toBe(15000);
  });

  it('throws PRODUCT_NOT_FOUND when the product does not exist', async () => {
    const productRepository = { findById: jest.fn().mockResolvedValue(null) } as any;
    const useCase = new QuoteCheckoutUseCase(productRepository, makeFeePolicy());

    await expect(useCase.execute({ productId: 'missing' })).rejects.toThrow(ApplicationError);
    await expect(useCase.execute({ productId: 'missing' })).rejects.toMatchObject({
      code: 'PRODUCT_NOT_FOUND',
      statusCode: 404,
    });
  });

  it('throws PRODUCT_OUT_OF_STOCK when the product has no stock', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue(makeProduct({ stock: 0 })),
    } as any;
    const useCase = new QuoteCheckoutUseCase(productRepository, makeFeePolicy());

    await expect(useCase.execute({ productId: 'product-1' })).rejects.toMatchObject({
      code: 'PRODUCT_OUT_OF_STOCK',
      statusCode: 409,
    });
  });
});
