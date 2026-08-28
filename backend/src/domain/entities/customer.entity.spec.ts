import { Customer } from './customer.entity';

describe('Customer', () => {
  const props = {
    id: 'customer-1',
    name: 'Juan',
    email: 'juan@test.com',
    phone: '123456789',
    createdAt: new Date('2024-01-01'),
  };

  it('exposes id and email getters', () => {
    const customer = new Customer(props);
    expect(customer.id).toBe('customer-1');
    expect(customer.email).toBe('juan@test.com');
  });

  it('toPrimitives returns a shallow copy of the props', () => {
    const customer = new Customer(props);
    const primitives = customer.toPrimitives();
    expect(primitives).toEqual(props);
    expect(primitives).not.toBe(props);
  });
});
