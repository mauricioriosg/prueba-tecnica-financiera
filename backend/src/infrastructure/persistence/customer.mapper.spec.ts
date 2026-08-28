import { CustomerMapper } from './customer.mapper';
import { Customer } from '../../domain/entities/customer.entity';

describe('CustomerMapper', () => {
  const customer = new Customer({
    id: 'c1',
    name: 'Juan',
    email: 'juan@test.com',
    phone: '123456789',
    createdAt: new Date('2024-01-01'),
  });

  it('round-trips toRecord/fromRecord', () => {
    const record = CustomerMapper.toRecord(customer);
    const restored = CustomerMapper.toDomain(record);
    expect(restored.toPrimitives()).toEqual(customer.toPrimitives());
  });
});
