import { Product } from './product.entity';

describe('Product', () => {
  const props = {
    id: 'product-1',
    name: 'Producto Demo',
    description: 'Demo',
    price: 10000,
    stock: 5,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  };

  it('exposes id, stock and price getters', () => {
    const product = new Product(props);
    expect(product.id).toBe('product-1');
    expect(product.stock).toBe(5);
    expect(product.price).toBe(10000);
  });

  it('hasStock returns true when stock >= quantity (default 1)', () => {
    const product = new Product(props);
    expect(product.hasStock()).toBe(true);
    expect(product.hasStock(5)).toBe(true);
  });

  it('hasStock returns false when stock < quantity', () => {
    const product = new Product(props);
    expect(product.hasStock(6)).toBe(false);
    expect(new Product({ ...props, stock: 0 }).hasStock()).toBe(false);
  });

  it('toPrimitives returns a shallow copy of the props', () => {
    const product = new Product(props);
    const primitives = product.toPrimitives();
    expect(primitives).toEqual(props);
    expect(primitives).not.toBe(props);
  });
});
