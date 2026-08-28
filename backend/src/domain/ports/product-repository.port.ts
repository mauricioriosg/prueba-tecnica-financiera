import { Product } from '../entities/product.entity';

export interface ProductRepository {
  findById(id: string): Promise<Product | null>;
  save(product: Product): Promise<Product>;
  decrementStock(id: string, quantity?: number): Promise<number>;
}
