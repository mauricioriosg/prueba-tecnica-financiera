import { InMemoryCustomerRepository } from './in-memory-customer.repository';
import { Customer } from '../../domain/entities/customer.entity';

const makeCustomer = (id: string) =>
  new Customer({
    id,
    name: 'Juan',
    email: 'juan@test.com',
    phone: '123456789',
    createdAt: new Date(),
  });

describe('InMemoryCustomerRepository', () => {
  it('save stores and returns the customer', async () => {
    const repo = new InMemoryCustomerRepository();
    const customer = makeCustomer('c1');
    expect(await repo.save(customer)).toBe(customer);
  });

  it('findById returns the customer when present', async () => {
    const repo = new InMemoryCustomerRepository();
    await repo.save(makeCustomer('c1'));
    expect((await repo.findById('c1'))?.id).toBe('c1');
  });

  it('findById returns null when absent', async () => {
    const repo = new InMemoryCustomerRepository();
    expect(await repo.findById('nope')).toBeNull();
  });
});
