export interface IdempotencyStore {
  has(key: string): boolean;
  get(key: string): unknown;
  set(key: string, value: unknown): void;
}

export class InMemoryIdempotencyStore implements IdempotencyStore {
  private readonly cache = new Map<string, unknown>();

  has(key: string): boolean {
    return this.cache.has(key);
  }

  get(key: string): unknown {
    return this.cache.get(key);
  }

  set(key: string, value: unknown): void {
    this.cache.set(key, value);
  }
}
