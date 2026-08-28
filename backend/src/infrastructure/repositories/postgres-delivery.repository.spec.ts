import { PostgresDeliveryRepository } from './postgres-delivery.repository';
import { Delivery } from '../../domain/entities/delivery.entity';
import { DeliveryRecord } from '../persistence/delivery-record';

const makeSql = () => ({ query: jest.fn() } as any);

const makeDelivery = () =>
  new Delivery({
    id: 'd1',
    customerId: 'c1',
    address: 'Calle 123',
    city: 'Santiago',
    phone: '123456789',
    status: 'PENDING',
    createdAt: new Date('2024-01-01'),
  });

describe('PostgresDeliveryRepository', () => {
  it('save runs the UPSERT with the record fields', async () => {
    const sql = makeSql();
    const repo = new PostgresDeliveryRepository(sql);
    const delivery = makeDelivery();

    const result = await repo.save(delivery);

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO deliveries'),
      ['d1', 'c1', 'Calle 123', 'Santiago', '123456789', 'PENDING', expect.any(Date)],
    );
    expect(result).toBe(delivery);
  });

  it('findById maps the row to a domain Delivery', async () => {
    const sql = makeSql();
    const row: DeliveryRecord = {
      id: 'd1',
      customerId: 'c1',
      address: 'Calle 123',
      city: 'Santiago',
      phone: '123456789',
      status: 'PENDING',
      createdAt: new Date('2024-01-01'),
    };
    sql.query.mockResolvedValue([row]);
    const repo = new PostgresDeliveryRepository(sql);

    const result = await repo.findById('d1');

    expect(sql.query).toHaveBeenCalledWith(expect.stringContaining('FROM deliveries'), ['d1']);
    expect(result?.id).toBe('d1');
  });

  it('findById returns null when no rows', async () => {
    const sql = makeSql();
    sql.query.mockResolvedValue([]);
    const repo = new PostgresDeliveryRepository(sql);
    expect(await repo.findById('missing')).toBeNull();
  });
});
