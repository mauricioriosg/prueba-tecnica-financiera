export interface SqlExecutor {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]>;
}
