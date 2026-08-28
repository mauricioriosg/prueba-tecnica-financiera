import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CheckoutModule } from './checkout.module';

@Module({
  imports: [
    // Loads variables from .env (e.g. PAYMENT_PUBLIC_KEY, PAYMENT_PRIVATE_KEY,
    // PAYMENT_INTEGRITY_SECRET) into process.env so isSandboxConfigured() and
    // the PaymentSandboxGateway adapters resolve the real config instead
    // of silently falling back to the FakePaymentGateway.
    ConfigModule.forRoot(),
    CheckoutModule,
  ],
})
export class AppModule {}
