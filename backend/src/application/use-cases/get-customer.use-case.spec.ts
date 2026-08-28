import { GetCustomerUseCase } from './get-customer.use-case';
import { Customer } from '../../domain/entities/customer.entity';
import { ApplicationError } from '../errors/application.error';

describe('GetCustomerUseCase', () => {
  const makeCustomer = () =>
    new Customer({
      id: 'customer-1',
      name: 'Juan',
      email: 'juan@test.com',
      phone: '123456789',
      createdAt: new Date(),
    });

  it('returns the customer primitives when found', async () => {
    const customerRepository = { findById: jest.fn().mockResolvedValue(makeCustomer()) } as any;
    const useCase = new GetCustomerUseCase(customerRepository);

    const result = await useCase.execute('customer-1');

    expect(customerRepository.findById).toHaveBeenCalledWith('customer-1');
    expect(result.id).toBe('customer-1');
  });

  it('throws CUSTOMER_NOT_FOUND when missing', async () => {
    const customerRepository = { findById: jest.fn().mockResolvedValue(null) } as any;
    const useCase = new GetCustomerUseCase(customerRepository);

    await expect(useCase.execute('missing')).rejects.toMatchObject({
      code: 'CUSTOMER_NOT_FOUND',
      statusCode: 404,
    });
  });
});
