import { CustomerController } from './customer.controller';
import { GetCustomerUseCase } from '../../application/use-cases/get-customer.use-case';

describe('CustomerController', () => {
  it('delegates getById to GetCustomerUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({ id: 'c1', name: 'Juan' });
    const controller = new CustomerController({ execute } as unknown as GetCustomerUseCase);

    const result = await controller.getById('c1');

    expect(execute).toHaveBeenCalledWith('c1');
    expect(result.id).toBe('c1');
  });

  it('propagates errors thrown by the use case', async () => {
    const execute = jest.fn().mockRejectedValue(new Error('Customer not found'));
    const controller = new CustomerController({ execute } as unknown as GetCustomerUseCase);

    await expect(controller.getById('missing')).rejects.toThrow('Customer not found');
  });
});
