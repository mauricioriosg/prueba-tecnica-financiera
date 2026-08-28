import { Delivery } from '../entities/delivery.entity';

export interface DeliveryRepository {
  save(delivery: Delivery): Promise<Delivery>;
  findById(id: string): Promise<Delivery | null>;
}
