import { GetDeliveryUseCase } from './get-delivery.use-case';
import { Delivery } from '../../domain/entities/delivery.entity';
import { ApplicationError } from '../errors/application.error';

describe('GetDeliveryUseCase', () => {
  const makeDelivery = () =>
    new Delivery({
      id: 'delivery-1',
      customerId: 'customer-1',
      address: 'Calle 123',
      city: 'Santiago',
      phone: '123456789',
      status: 'PENDING',
      createdAt: new Date(),
    });

  it('returns the delivery primitives when found', async () => {
    const deliveryRepository = { findById: jest.fn().mockResolvedValue(makeDelivery()) } as any;
    const useCase = new GetDeliveryUseCase(deliveryRepository);

    const result = await useCase.execute('delivery-1');

    expect(deliveryRepository.findById).toHaveBeenCalledWith('delivery-1');
    expect(result.id).toBe('delivery-1');
  });

  it('throws DELIVERY_NOT_FOUND when missing', async () => {
    const deliveryRepository = { findById: jest.fn().mockResolvedValue(null) } as any;
    const useCase = new GetDeliveryUseCase(deliveryRepository);

    await expect(useCase.execute('missing')).rejects.toMatchObject({
      code: 'DELIVERY_NOT_FOUND',
      statusCode: 404,
    });
  });
});
