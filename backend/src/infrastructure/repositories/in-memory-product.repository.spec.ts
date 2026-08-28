import { InMemoryProductRepository } from './in-memory-product.repository';
import { Product } from '../../domain/entities/product.entity';

const makeProduct = (id: string, stock: number) =>
  new Product({
    id,
    name: 'Producto Demo',
    description: 'Demo',
    price: 10000,
    stock,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

describe('InMemoryProductRepository', () => {
  it('seeds products from the constructor and findById returns them', async () => {
    const repo = new InMemoryProductRepository([makeProduct('p1', 5)]);
    const found = await repo.findById('p1');
    expect(found?.id).toBe('p1');
  });

  it('findById returns null when absent', async () => {
    const repo = new InMemoryProductRepository();
    expect(await repo.findById('nope')).toBeNull();
  });

  it('save stores and returns the product', async () => {
    const repo = new InMemoryProductRepository();
    const product = makeProduct('p2', 3);
    const saved = await repo.save(product);
    expect(saved).toBe(product);
    expect((await repo.findById('p2'))?.stock).toBe(3);
  });

  it('decrementStock reduces stock and returns 1 on success', async () => {
    const repo = new InMemoryProductRepository([makeProduct('p1', 5)]);
    const affected = await repo.decrementStock('p1', 2);
    expect(affected).toBe(1);
    expect((await repo.findById('p1'))?.stock).toBe(3);
  });

  it('decrementStock returns 0 when product is missing', async () => {
    const repo = new InMemoryProductRepository();
    expect(await repo.decrementStock('missing', 1)).toBe(0);
  });

  it('decrementStock returns 0 when stock is insufficient', async () => {
    const repo = new InMemoryProductRepository([makeProduct('p1', 1)]);
    expect(await repo.decrementStock('p1', 2)).toBe(0);
  });

  it('decrementStock defaults quantity to 1', async () => {
    const repo = new InMemoryProductRepository([makeProduct('p1', 1)]);
    await repo.decrementStock('p1');
    expect((await repo.findById('p1'))?.stock).toBe(0);
  });
});
