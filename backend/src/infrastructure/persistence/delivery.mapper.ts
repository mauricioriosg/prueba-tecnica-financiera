import { Delivery } from '../../domain/entities/delivery.entity';
import { DeliveryRecord } from './delivery-record';

export class DeliveryMapper {
  static toDomain(record: DeliveryRecord): Delivery {
    return new Delivery({
      id: record.id,
      customerId: record.customerId,
      address: record.address,
      city: record.city,
      phone: record.phone,
      status: record.status,
      createdAt: record.createdAt,
    });
  }

  static toRecord(delivery: Delivery): DeliveryRecord {
    const data = delivery.toPrimitives();
    return {
      id: data.id,
      customerId: data.customerId,
      address: data.address,
      city: data.city,
      phone: data.phone,
      status: data.status,
      createdAt: data.createdAt,
    };
  }
}
