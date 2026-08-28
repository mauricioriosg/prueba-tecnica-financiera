import { DeliveryRepository } from '../../domain/ports/delivery-repository.port';
import { ApplicationError } from '../errors/application.error';

export class GetDeliveryUseCase {
  constructor(private readonly deliveryRepository: DeliveryRepository) {}

  async execute(id: string) {
    const delivery = await this.deliveryRepository.findById(id);

    if (!delivery) {
      throw new ApplicationError('Delivery not found', 'DELIVERY_NOT_FOUND', 404);
    }

    return delivery.toPrimitives();
  }
}
