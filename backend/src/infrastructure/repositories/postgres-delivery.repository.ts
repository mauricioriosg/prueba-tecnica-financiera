import { Delivery } from '../../domain/entities/delivery.entity';
import { DeliveryRepository } from '../../domain/ports/delivery-repository.port';
import { SqlExecutor } from '../database/sql-executor';
import { DeliveryMapper } from '../persistence/delivery.mapper';
import { DeliveryRecord } from '../persistence/delivery-record';

export class PostgresDeliveryRepository implements DeliveryRepository {
  constructor(private readonly sql: SqlExecutor) {}

  async save(delivery: Delivery): Promise<Delivery> {
    const record = DeliveryMapper.toRecord(delivery);
    await this.sql.query(
      `INSERT INTO deliveries (id, customer_id, address, city, phone, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         customer_id = EXCLUDED.customer_id,
         address = EXCLUDED.address,
         city = EXCLUDED.city,
         phone = EXCLUDED.phone,
         status = EXCLUDED.status`,
      [
        record.id,
        record.customerId,
        record.address,
        record.city,
        record.phone,
        record.status,
        record.createdAt,
      ],
    );
    return delivery;
  }

  async findById(id: string): Promise<Delivery | null> {
    const rows = await this.sql.query<DeliveryRecord>(
      `SELECT id, customer_id AS "customerId", address, city, phone, status, created_at AS "createdAt"
       FROM deliveries WHERE id = $1 LIMIT 1`,
      [id],
    );
    if (rows.length === 0) {
      return null;
    }
    return DeliveryMapper.toDomain(rows[0]);
  }
}
