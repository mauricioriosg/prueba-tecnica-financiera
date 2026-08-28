import { ProductRepository } from '../../domain/ports/product-repository.port';
import { ProductResponse } from '../dto/product.response';

export class GetProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(productId: string): Promise<ProductResponse> {
    const product = await this.productRepository.findById(productId);

    if (!product) {
      throw new Error('Product not found');
    }

    return {
      id: product.id,
      name: (product as any).props?.name ?? 'Producto Demo',
      description: (product as any).props?.description ?? 'Producto Demo',
      price: product.price,
      stock: product.stock,
    };
  }
}
