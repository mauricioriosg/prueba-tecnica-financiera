import { Product } from '../../domain/entities/product.entity';
import { ProductRecord } from './product-record';

export class ProductMapper {
  static toDomain(record: ProductRecord): Product {
    return new Product({
      id: record.id,
      name: record.name,
      description: record.description,
      price: record.price,
      stock: record.stock,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  static toRecord(product: Product): ProductRecord {
    const data = product.toPrimitives();
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      price: data.price,
      stock: data.stock,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}
