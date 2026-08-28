import { ProductMapper } from './product.mapper';
import { Product } from '../../domain/entities/product.entity';

describe('ProductMapper', () => {
  const product = new Product({
    id: 'p1',
    name: 'Producto Demo',
    description: 'Demo',
    price: 10000,
    stock: 5,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  });

  it('round-trips toRecord/fromRecord', () => {
    const record = ProductMapper.toRecord(product);
    const restored = ProductMapper.toDomain(record);
    expect(restored.toPrimitives()).toEqual(product.toPrimitives());
  });
});
