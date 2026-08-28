import { Delivery } from '../../domain/entities/delivery.entity';
import { DeliveryRepository } from '../../domain/ports/delivery-repository.port';

export class InMemoryDeliveryRepository implements DeliveryRepository {
  private readonly items = new Map<string, Delivery>();

  async save(delivery: Delivery): Promise<Delivery> {
    this.items.set(delivery.id, delivery);
    return delivery;
  }

  async findById(id: string): Promise<Delivery | null> {
    return this.items.get(id) ?? null;
  }
}
