import { DatabaseModule } from './database.module';

describe('DatabaseModule', () => {
  it('is a decoratable module class', () => {
    expect(() => new DatabaseModule()).not.toThrow();
  });
});
