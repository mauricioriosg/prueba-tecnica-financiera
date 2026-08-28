import { Product } from '../../domain/entities/product.entity';
import { ProductRepository } from '../../domain/ports/product-repository.port';

export class InMemoryProductRepository implements ProductRepository {
  private readonly items = new Map<string, Product>();

  constructor(initialItems: Product[] = []) {
    initialItems.forEach((item) => this.items.set(item.id, item));
  }

  async findById(id: string): Promise<Product | null> {
    return this.items.get(id) ?? null;
  }

  async save(product: Product): Promise<Product> {
    this.items.set(product.id, product);
    return product;
  }

  async decrementStock(id: string, quantity = 1): Promise<number> {
    const product = this.items.get(id);
    if (!product || product.stock < quantity) {
      return 0;
    }
    const updated = new Product({
      ...product.toPrimitives(),
      stock: product.stock - quantity,
      updatedAt: new Date(),
    });
    this.items.set(id, updated);
    return 1;
  }
}
