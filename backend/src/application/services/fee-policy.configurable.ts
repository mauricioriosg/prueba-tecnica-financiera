import { Injectable, Optional } from '@nestjs/common';
import {
  FeeInput,
  FeePolicy,
  FeeResult,
} from '../../domain/ports/fee-policy.port';

const DEFAULT_BASE_FEE_RATE = 1;
const DEFAULT_DELIVERY_FEE_FLAT = 5000;

@Injectable()
export class ConfigurableFeePolicy implements FeePolicy {
  private readonly baseFeeRate: number;
  private readonly deliveryFeeFlat: number;

  constructor(
    @Optional() baseFeeRate?: number,
    @Optional() deliveryFeeFlat?: number,
  ) {
    this.baseFeeRate =
      baseFeeRate ?? ConfigurableFeePolicy.readNumberFromEnv(
        'BASE_FEE_RATE',
        DEFAULT_BASE_FEE_RATE,
      );
    this.deliveryFeeFlat =
      deliveryFeeFlat ?? ConfigurableFeePolicy.readNumberFromEnv(
        'DELIVERY_FEE_FLAT',
        DEFAULT_DELIVERY_FEE_FLAT,
      );
  }

  calculate(input: FeeInput): FeeResult {
    const price = input.price ?? 0;
    const baseFee = price * this.baseFeeRate;
    const deliveryFee = this.deliveryFeeFlat;

    return { baseFee, deliveryFee };
  }

  private static readNumberFromEnv(name: string, fallback: number): number {
    const raw = process.env[name];
    if (raw === undefined || raw === '') {
      return fallback;
    }

    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
}
