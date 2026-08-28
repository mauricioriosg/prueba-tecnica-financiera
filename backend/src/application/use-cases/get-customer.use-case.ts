import { CustomerRepository } from '../../domain/ports/customer-repository.port';
import { ApplicationError } from '../errors/application.error';

export class GetCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(id: string) {
    const customer = await this.customerRepository.findById(id);

    if (!customer) {
      throw new ApplicationError('Customer not found', 'CUSTOMER_NOT_FOUND', 404);
    }

    return customer.toPrimitives();
  }
}
