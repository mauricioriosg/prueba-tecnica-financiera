import { InMemoryIdempotencyStore, IdempotencyStore } from './idempotency.store';

describe('InMemoryIdempotencyStore', () => {
  it('starts empty and returns false from has()', () => {
    const store = new InMemoryIdempotencyStore();
    expect(store.has('k')).toBe(false);
    expect(store.get('k')).toBeUndefined();
  });

  it('stores and retrieves a value via set/get/has', () => {
    const store: IdempotencyStore = new InMemoryIdempotencyStore();
    store.set('k', { ok: true });

    expect(store.has('k')).toBe(true);
    expect(store.get('k')).toEqual({ ok: true });
  });

  it('overwrites an existing key', () => {
    const store = new InMemoryIdempotencyStore();
    store.set('k', 1);
    store.set('k', 2);
    expect(store.get('k')).toBe(2);
  });
});
