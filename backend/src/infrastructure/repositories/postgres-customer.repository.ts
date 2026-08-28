import { Customer } from '../../domain/entities/customer.entity';
import { CustomerRepository } from '../../domain/ports/customer-repository.port';
import { SqlExecutor } from '../database/sql-executor';
import { CustomerMapper } from '../persistence/customer.mapper';
import { CustomerRecord } from '../persistence/customer-record';

export class PostgresCustomerRepository implements CustomerRepository {
  constructor(private readonly sql: SqlExecutor) {}

  async save(customer: Customer): Promise<Customer> {
    const record = CustomerMapper.toRecord(customer);
    await this.sql.query(
      `INSERT INTO customers (id, name, email, phone, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         email = EXCLUDED.email,
         phone = EXCLUDED.phone`,
      [record.id, record.name, record.email, record.phone, record.createdAt],
    );
    return customer;
  }

  async findById(id: string): Promise<Customer | null> {
    const rows = await this.sql.query<CustomerRecord>(
      `SELECT id, name, email, phone, created_at AS "createdAt"
       FROM customers WHERE id = $1 LIMIT 1`,
      [id],
    );
    if (rows.length === 0) {
      return null;
    }
    return CustomerMapper.toDomain(rows[0]);
  }
}
