import { SqlExecutor } from './sql-executor';

export class NoopSqlExecutor implements SqlExecutor {
  async query<T = unknown>(): Promise<T[]> {
    throw new Error('SQL executor not configured yet');
  }
}
