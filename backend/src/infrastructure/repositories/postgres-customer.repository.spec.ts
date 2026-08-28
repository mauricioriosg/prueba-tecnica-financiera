import { PostgresCustomerRepository } from './postgres-customer.repository';
import { Customer } from '../../domain/entities/customer.entity';
import { CustomerRecord } from '../persistence/customer-record';

const makeSql = () => ({ query: jest.fn() } as any);

const makeCustomer = () =>
  new Customer({
    id: 'c1',
    name: 'Juan',
    email: 'juan@test.com',
    phone: '123456789',
    createdAt: new Date('2024-01-01'),
  });

describe('PostgresCustomerRepository', () => {
  it('save runs the UPSERT with the record fields', async () => {
    const sql = makeSql();
    const repo = new PostgresCustomerRepository(sql);
    const customer = makeCustomer();

    const result = await repo.save(customer);

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO customers'),
      ['c1', 'Juan', 'juan@test.com', '123456789', expect.any(Date)],
    );
    expect(result).toBe(customer);
  });

  it('findById maps the row to a domain Customer', async () => {
    const sql = makeSql();
    const row: CustomerRecord = {
      id: 'c1',
      name: 'Juan',
      email: 'juan@test.com',
      phone: '123456789',
      createdAt: new Date('2024-01-01'),
    };
    sql.query.mockResolvedValue([row]);
    const repo = new PostgresCustomerRepository(sql);

    const result = await repo.findById('c1');

    expect(sql.query).toHaveBeenCalledWith(expect.stringContaining('FROM customers'), ['c1']);
    expect(result?.id).toBe('c1');
  });

  it('findById returns null when no rows', async () => {
    const sql = makeSql();
    sql.query.mockResolvedValue([]);
    const repo = new PostgresCustomerRepository(sql);
    expect(await repo.findById('missing')).toBeNull();
  });
});
