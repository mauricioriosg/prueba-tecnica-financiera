import { Customer } from '../../domain/entities/customer.entity';
import { CustomerRecord } from './customer-record';

export class CustomerMapper {
  static toDomain(record: CustomerRecord): Customer {
    return new Customer({
      id: record.id,
      name: record.name,
      email: record.email,
      phone: record.phone,
      createdAt: record.createdAt,
    });
  }

  static toRecord(customer: Customer): CustomerRecord {
    const data = customer.toPrimitives();
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      createdAt: data.createdAt,
    };
  }
}
