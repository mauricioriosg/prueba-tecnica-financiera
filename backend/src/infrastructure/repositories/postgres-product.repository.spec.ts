import { PostgresProductRepository } from './postgres-product.repository';
import { Product } from '../../domain/entities/product.entity';
import { ProductRecord } from '../persistence/product-record';

const makeSql = () => {
  const query = jest.fn();
  return { query } as any;
};

const makeProduct = () =>
  new Product({
    id: 'p1',
    name: 'Producto Demo',
    description: 'Demo',
    price: 10000,
    stock: 5,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  });

describe('PostgresProductRepository', () => {
  it('findById runs the SELECT and maps the first row to a domain Product', async () => {
    const sql = makeSql();
    const row: ProductRecord = {
      id: 'p1',
      name: 'Producto Demo',
      description: 'Demo',
      price: 10000,
      stock: 5,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    };
    sql.query.mockResolvedValue([row]);

    const repo = new PostgresProductRepository(sql);
    const result = await repo.findById('p1');

    expect(sql.query).toHaveBeenCalledWith(expect.stringContaining('FROM products'), ['p1']);
    expect(result?.id).toBe('p1');
    expect(result?.stock).toBe(5);
  });

  it('findById returns null when no rows', async () => {
    const sql = makeSql();
    sql.query.mockResolvedValue([]);
    const repo = new PostgresProductRepository(sql);
    expect(await repo.findById('missing')).toBeNull();
  });

  it('save runs the INSERT with the record fields', async () => {
    const sql = makeSql();
    const repo = new PostgresProductRepository(sql);
    const product = makeProduct();

    const result = await repo.save(product);

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO products'),
      ['p1', 'Producto Demo', 'Demo', 10000, 5, expect.any(Date), expect.any(Date)],
    );
    expect(result).toBe(product);
  });

  it('decrementStock runs the UPDATE ... RETURNING and returns affected count', async () => {
    const sql = makeSql();
    sql.query.mockResolvedValue([{ id: 'p1' }]);
    const repo = new PostgresProductRepository(sql);

    const affected = await repo.decrementStock('p1', 2);

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE products SET stock = stock - $1'),
      [2, 'p1'],
    );
    expect(affected).toBe(1);
  });

  it('decrementStock returns 0 when no row returned', async () => {
    const sql = makeSql();
    sql.query.mockResolvedValue([]);
    const repo = new PostgresProductRepository(sql);
    expect(await repo.decrementStock('p1')).toBe(0);
  });
});
