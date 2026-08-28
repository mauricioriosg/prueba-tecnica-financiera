import { OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import { SqlExecutor } from './sql-executor';

export class PgSqlExecutor implements SqlExecutor, OnModuleDestroy {
  private static pool: Pool | null = null;

  constructor(connectionString: string | undefined = process.env.DATABASE_URL) {
    if (!PgSqlExecutor.pool) {
      if (!connectionString) {
        throw new Error('PgSqlExecutor requires DATABASE_URL');
      }
      PgSqlExecutor.pool = new Pool({ connectionString });
    }
  }

  async query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]> {
    const result = await PgSqlExecutor.pool!.query(sql, params);
    return result.rows as T[];
  }

  async onModuleDestroy(): Promise<void> {
    if (PgSqlExecutor.pool) {
      await PgSqlExecutor.pool.end();
      PgSqlExecutor.pool = null;
    }
  }
}
