import { InMemoryDeliveryRepository } from './in-memory-delivery.repository';
import { Delivery } from '../../domain/entities/delivery.entity';

const makeDelivery = (id: string) =>
  new Delivery({
    id,
    customerId: 'c1',
    address: 'Calle 123',
    city: 'Santiago',
    phone: '123456789',
    status: 'PENDING',
    createdAt: new Date(),
  });

describe('InMemoryDeliveryRepository', () => {
  it('save stores and returns the delivery', async () => {
    const repo = new InMemoryDeliveryRepository();
    const delivery = makeDelivery('d1');
    expect(await repo.save(delivery)).toBe(delivery);
  });

  it('findById returns the delivery when present', async () => {
    const repo = new InMemoryDeliveryRepository();
    await repo.save(makeDelivery('d1'));
    expect((await repo.findById('d1'))?.id).toBe('d1');
  });

  it('findById returns null when absent', async () => {
    const repo = new InMemoryDeliveryRepository();
    expect(await repo.findById('nope')).toBeNull();
  });
});
