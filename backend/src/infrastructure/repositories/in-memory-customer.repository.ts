import { Customer } from '../../domain/entities/customer.entity';
import { CustomerRepository } from '../../domain/ports/customer-repository.port';

export class InMemoryCustomerRepository implements CustomerRepository {
  private readonly items = new Map<string, Customer>();

  async save(customer: Customer): Promise<Customer> {
    this.items.set(customer.id, customer);
    return customer;
  }

  async findById(id: string): Promise<Customer | null> {
    return this.items.get(id) ?? null;
  }
}
