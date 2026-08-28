import { Delivery } from './delivery.entity';

describe('Delivery', () => {
  const props = {
    id: 'delivery-1',
    customerId: 'customer-1',
    address: 'Calle 123',
    city: 'Santiago',
    phone: '123456789',
    status: 'PENDING',
    createdAt: new Date('2024-01-01'),
  };

  it('exposes id and customerId getters', () => {
    const delivery = new Delivery(props);
    expect(delivery.id).toBe('delivery-1');
    expect(delivery.customerId).toBe('customer-1');
  });

  it('toPrimitives returns a shallow copy of the props', () => {
    const delivery = new Delivery(props);
    const primitives = delivery.toPrimitives();
    expect(primitives).toEqual(props);
    expect(primitives).not.toBe(props);
  });
});
