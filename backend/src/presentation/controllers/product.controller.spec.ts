import { ProductController } from './product.controller';
import { GetProductUseCase } from '../../application/use-cases/get-product.use-case';

describe('ProductController', () => {
  it('should delegate to GetProductUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({
      id: 'product-1',
      name: 'Producto Demo',
      description: 'Demo',
      price: 10000,
      stock: 10,
    });

    const useCase = { execute } as unknown as GetProductUseCase;
    const controller = new ProductController(useCase);

    const result = await controller.getById('product-1');

    expect(execute).toHaveBeenCalledWith('product-1');
    expect(result.id).toBe('product-1');
  });
});
