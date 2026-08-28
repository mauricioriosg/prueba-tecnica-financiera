import { Product } from '../../domain/entities/product.entity';
import { ProductRepository } from '../../domain/ports/product-repository.port';
import { SqlExecutor } from '../database/sql-executor';
import { ProductMapper } from '../persistence/product.mapper';
import { ProductRecord } from '../persistence/product-record';

export class PostgresProductRepository implements ProductRepository {
  constructor(private readonly sql: SqlExecutor) {}

  async findById(id: string): Promise<Product | null> {
    const rows = await this.sql.query<ProductRecord>(
      'SELECT id, name, description, price, stock, created_at AS "createdAt", updated_at AS "updatedAt" FROM products WHERE id = $1 LIMIT 1',
      [id],
    );

    if (rows.length === 0) {
      return null;
    }

    return ProductMapper.toDomain(rows[0]);
  }

  async save(product: Product): Promise<Product> {
    const record = ProductMapper.toRecord(product);

    await this.sql.query(
      'INSERT INTO products (id, name, description, price, stock, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [
        record.id,
        record.name,
        record.description,
        record.price,
        record.stock,
        record.createdAt,
        record.updatedAt,
      ],
    );

    return product;
  }

  async decrementStock(id: string, quantity = 1): Promise<number> {
    const rows = await this.sql.query<{ id: string }>(
      'UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2 AND stock >= $1 RETURNING id',
      [quantity, id],
    );
    return rows.length;
  }
}
