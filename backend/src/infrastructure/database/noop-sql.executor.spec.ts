import { NoopSqlExecutor } from './noop-sql.executor';

describe('NoopSqlExecutor', () => {
  it('throws on query because it is not configured', async () => {
    const executor = new NoopSqlExecutor();
    await expect(executor.query()).rejects.toThrow('SQL executor not configured yet');
  });
});
