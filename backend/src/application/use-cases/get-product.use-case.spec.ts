import { GetProductUseCase } from './get-product.use-case';
import { Product } from '../../domain/entities/product.entity';

describe('GetProductUseCase', () => {
  const makeProduct = () =>
    new Product({
      id: 'product-1',
      name: 'Producto Demo',
      description: 'Demo',
      price: 10000,
      stock: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

  it('returns the product primitive mapped to a response', async () => {
    const productRepository = { findById: jest.fn().mockResolvedValue(makeProduct()) } as any;
    const useCase = new GetProductUseCase(productRepository);

    const result = await useCase.execute('product-1');

    expect(productRepository.findById).toHaveBeenCalledWith('product-1');
    expect(result).toEqual({
      id: 'product-1',
      name: 'Producto Demo',
      description: 'Demo',
      price: 10000,
      stock: 5,
    });
  });

  it('throws when the product does not exist', async () => {
    const productRepository = { findById: jest.fn().mockResolvedValue(null) } as any;
    const useCase = new GetProductUseCase(productRepository);

    await expect(useCase.execute('missing')).rejects.toThrow('Product not found');
  });

  it('falls back to defaults when the product has no props (defensive branch)', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue({ id: 'x', price: 0, stock: 0 }),
    } as any;
    const useCase = new GetProductUseCase(productRepository);

    const result = await useCase.execute('x');

    expect(result.name).toBe('Producto Demo');
    expect(result.description).toBe('Producto Demo');
  });
});
