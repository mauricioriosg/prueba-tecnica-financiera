jest.mock('pg', () => ({
  Pool: jest.fn().mockImplementation(() => ({
    query: jest.fn().mockResolvedValue({ rows: [{ id: 'row-1' }] }),
    end: jest.fn().mockResolvedValue(undefined),
  })),
}));

import { Pool } from 'pg';
import { PgSqlExecutor } from './pg-sql-executor';

describe('PgSqlExecutor', () => {
  const mockedPool = Pool as unknown as jest.Mock;

  beforeEach(() => {
    delete process.env.DATABASE_URL;
    (PgSqlExecutor as any).pool = null;
    mockedPool.mockClear();
  });

  it('throws when neither connectionString nor DATABASE_URL is provided', () => {
    expect(() => new PgSqlExecutor()).toThrow('PgSqlExecutor requires DATABASE_URL');
  });

  it('creates a Pool from the connection string and runs a query', async () => {
    const executor = new PgSqlExecutor('postgres://localhost/test');

    const rows = await executor.query('SELECT 1', [1]);
    expect(rows).toEqual([{ id: 'row-1' }]);

    const instance = mockedPool.mock.results[0].value;
    expect(instance.query).toHaveBeenCalledWith('SELECT 1', [1]);
  });

  it('reuses the static pool across instances', () => {
    new PgSqlExecutor('postgres://localhost/test');
    const firstPool = (PgSqlExecutor as any).pool;
    new PgSqlExecutor('postgres://localhost/other');
    expect((PgSqlExecutor as any).pool).toBe(firstPool);
  });

  it('onModuleDestroy ends the pool and clears it', async () => {
    new PgSqlExecutor('postgres://localhost/test');
    const instance = mockedPool.mock.results[0].value;

    await (PgSqlExecutor as any).pool; // ensure set
    await (new PgSqlExecutor('postgres://localhost/test') as any).onModuleDestroy();

    expect(instance.end).toHaveBeenCalled();
    expect((PgSqlExecutor as any).pool).toBeNull();
  });
});
