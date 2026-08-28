import { Module } from '@nestjs/common';
import { Product } from './domain/entities/product.entity';
import { makeProcessCheckoutUseCase } from './application/services/process-checkout.factory';
import {
  CUSTOMER_REPOSITORY,
  DELIVERY_REPOSITORY,
  IDEMPOTENCY_STORE,
  PAYMENT_GATEWAY,
  PRODUCT_REPOSITORY,
  SQL_EXECUTOR,
  TRANSACTION_REPOSITORY,
} from './application/tokens';
import { InMemoryCustomerRepository } from './infrastructure/repositories/in-memory-customer.repository';
import { InMemoryDeliveryRepository } from './infrastructure/repositories/in-memory-delivery.repository';
import { InMemoryProductRepository } from './infrastructure/repositories/in-memory-product.repository';
import { InMemoryTransactionRepository } from './infrastructure/repositories/in-memory-transaction.repository';
import { PostgresProductRepository } from './infrastructure/repositories/postgres-product.repository';
import { PostgresTransactionRepository } from './infrastructure/repositories/postgres-transaction.repository';
import { PostgresCustomerRepository } from './infrastructure/repositories/postgres-customer.repository';
import { PostgresDeliveryRepository } from './infrastructure/repositories/postgres-delivery.repository';
import { FakePaymentGateway } from './infrastructure/payment/fake-payment.gateway';
import { PaymentSandboxGateway } from './infrastructure/payment/payment-sandbox.gateway';
import { isSandboxConfigured } from './infrastructure/payment/payment-sandbox.config';
import { CheckoutController } from './presentation/controllers/checkout.controller';
import { ProcessCheckoutUseCase } from './application/use-cases/process-checkout.use-case';
import { GetProductUseCase } from './application/use-cases/get-product.use-case';
import { ProductController } from './presentation/controllers/product.controller';
import { ConfigurableFeePolicy } from './application/services/fee-policy.configurable';
import { QuoteCheckoutUseCase } from './application/use-cases/quote-checkout.use-case';
import { InMemoryIdempotencyStore } from './application/services/idempotency.store';
import { GetTransactionUseCase } from './application/use-cases/get-transaction.use-case';
import { GetCustomerUseCase } from './application/use-cases/get-customer.use-case';
import { GetDeliveryUseCase } from './application/use-cases/get-delivery.use-case';
import { TransactionController } from './presentation/controllers/transaction.controller';
import { CustomerController } from './presentation/controllers/customer.controller';
import { DeliveryController } from './presentation/controllers/delivery.controller';
import { SqlExecutor } from './infrastructure/database/sql-executor';
import { PgSqlExecutor } from './infrastructure/database/pg-sql-executor';
import { NoopSqlExecutor } from './infrastructure/database/noop-sql.executor';

const usePostgres = (): boolean => Boolean(process.env.DATABASE_URL);

@Module({
  controllers: [
    CheckoutController,
    ProductController,
    TransactionController,
    CustomerController,
    DeliveryController,
  ],
  providers: [
    {
      provide: ConfigurableFeePolicy,
      useClass: ConfigurableFeePolicy,
    },
    {
      provide: SQL_EXECUTOR,
      useFactory: () => (usePostgres() ? new PgSqlExecutor() : new NoopSqlExecutor()),
    },
    {
      provide: PRODUCT_REPOSITORY,
      inject: [SQL_EXECUTOR],
      useFactory: (sql: SqlExecutor) =>
        usePostgres()
          ? new PostgresProductRepository(sql)
          : new InMemoryProductRepository([
              new Product({
                id: 'product-1',
                name: 'Producto Demo',
                description: 'Producto inicial de bootstrap',
                price: 10000,
                stock: 10,
                createdAt: new Date(),
                updatedAt: new Date(),
              }),
            ]),
    },
    {
      provide: CUSTOMER_REPOSITORY,
      inject: [SQL_EXECUTOR],
      useFactory: (sql: SqlExecutor) =>
        usePostgres() ? new PostgresCustomerRepository(sql) : new InMemoryCustomerRepository(),
    },
    {
      provide: DELIVERY_REPOSITORY,
      inject: [SQL_EXECUTOR],
      useFactory: (sql: SqlExecutor) =>
        usePostgres() ? new PostgresDeliveryRepository(sql) : new InMemoryDeliveryRepository(),
    },
    {
      provide: TRANSACTION_REPOSITORY,
      inject: [SQL_EXECUTOR],
      useFactory: (sql: SqlExecutor) =>
        usePostgres()
          ? new PostgresTransactionRepository(sql)
          : new InMemoryTransactionRepository(),
    },
    {
      provide: IDEMPOTENCY_STORE,
      useClass: InMemoryIdempotencyStore,
    },
    {
      provide: PAYMENT_GATEWAY,
      useFactory: () =>
        isSandboxConfigured() ? new PaymentSandboxGateway() : new FakePaymentGateway(),
    },
    {
      provide: ProcessCheckoutUseCase,
      inject: [
        PRODUCT_REPOSITORY,
        CUSTOMER_REPOSITORY,
        DELIVERY_REPOSITORY,
        TRANSACTION_REPOSITORY,
        PAYMENT_GATEWAY,
        ConfigurableFeePolicy,
      ],
      useFactory: makeProcessCheckoutUseCase,
    },
    {
      provide: QuoteCheckoutUseCase,
      inject: [PRODUCT_REPOSITORY, ConfigurableFeePolicy],
      useFactory: (productRepository, feePolicy) =>
        new QuoteCheckoutUseCase(productRepository, feePolicy),
    },
    {
      provide: GetProductUseCase,
      inject: [PRODUCT_REPOSITORY],
      useFactory: (productRepository) => new GetProductUseCase(productRepository),
    },
    {
      provide: GetTransactionUseCase,
      inject: [TRANSACTION_REPOSITORY],
      useFactory: (transactionRepository) => new GetTransactionUseCase(transactionRepository),
    },
    {
      provide: GetCustomerUseCase,
      inject: [CUSTOMER_REPOSITORY],
      useFactory: (customerRepository) => new GetCustomerUseCase(customerRepository),
    },
    {
      provide: GetDeliveryUseCase,
      inject: [DELIVERY_REPOSITORY],
      useFactory: (deliveryRepository) => new GetDeliveryUseCase(deliveryRepository),
    },
  ],
})
export class CheckoutModule {}
