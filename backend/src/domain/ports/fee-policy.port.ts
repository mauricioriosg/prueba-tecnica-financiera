export interface FeeInput {
  price: number;
  quantity?: number;
}

export interface FeeResult {
  baseFee: number;
  deliveryFee: number;
}

export interface FeePolicy {
  calculate(input: FeeInput): FeeResult;
}
