import { ProductRepository } from '../../domain/ports/product-repository.port';
import { FeePolicy } from '../../domain/ports/fee-policy.port';
import { ApplicationError } from '../errors/application.error';
import { QuoteCheckoutRequest } from '../dto/quote-checkout.request';
import { QuoteCheckoutResponse } from '../dto/quote-checkout.response';

export class QuoteCheckoutUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly feePolicy: FeePolicy,
  ) {}

  async execute(request: QuoteCheckoutRequest): Promise<QuoteCheckoutResponse> {
    const product = await this.productRepository.findById(request.productId);

    if (!product) {
      throw new ApplicationError('Product not found', 'PRODUCT_NOT_FOUND', 404);
    }

    if (!product.hasStock()) {
      throw new ApplicationError('Product without stock', 'PRODUCT_OUT_OF_STOCK', 409);
    }

    const { baseFee, deliveryFee } = this.feePolicy.calculate({
      price: product.price,
      quantity: 1,
    });

    return {
      productId: request.productId,
      baseFee,
      deliveryFee,
      total: baseFee + deliveryFee,
    };
  }
}
