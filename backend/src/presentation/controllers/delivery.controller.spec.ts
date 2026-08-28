import { DeliveryController } from './delivery.controller';
import { GetDeliveryUseCase } from '../../application/use-cases/get-delivery.use-case';

describe('DeliveryController', () => {
  it('delegates getById to GetDeliveryUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({ id: 'd1' });
    const controller = new DeliveryController({ execute } as unknown as GetDeliveryUseCase);

    const result = await controller.getById('d1');

    expect(execute).toHaveBeenCalledWith('d1');
    expect(result.id).toBe('d1');
  });

  it('propagates errors thrown by the use case', async () => {
    const execute = jest.fn().mockRejectedValue(new Error('Delivery not found'));
    const controller = new DeliveryController({ execute } as unknown as GetDeliveryUseCase);

    await expect(controller.getById('missing')).rejects.toThrow('Delivery not found');
  });
});
