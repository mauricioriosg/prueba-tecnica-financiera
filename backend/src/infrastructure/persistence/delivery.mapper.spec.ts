import { DeliveryMapper } from './delivery.mapper';
import { Delivery } from '../../domain/entities/delivery.entity';

describe('DeliveryMapper', () => {
  const delivery = new Delivery({
    id: 'd1',
    customerId: 'c1',
    address: 'Calle 123',
    city: 'Santiago',
    phone: '123456789',
    status: 'PENDING',
    createdAt: new Date('2024-01-01'),
  });

  it('round-trips toRecord/fromRecord', () => {
    const record = DeliveryMapper.toRecord(delivery);
    const restored = DeliveryMapper.toDomain(record);
    expect(restored.toPrimitives()).toEqual(delivery.toPrimitives());
  });
});
