import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

// El e2e levanta la app real (HTTP -> controladores -> casos de uso -> Postgres
// del docker) contra la base que expone el contenedor en localhost:5432.
process.env.DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgres://pruebafinaciera:pruebafinaciera@localhost:5433/pruebafinaciera';
// Sin API key de sandbox -> se usa el FakePaymentGateway (aprobación simulada).
process.env.PAYMENT_API_URL = '';

const VALID_CARD = '4242424242424242'; // Luhn válido
const INVALID_CARD = '4111111111111112'; // Luhn inválido

describe('Checkout e2e (HTTP + Postgres)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const baseRequest = () => ({
    productId: 'product-1',
    customer: { name: 'Juan Perez', email: 'juan@example.com', phone: '3001234567' },
    delivery: { address: 'Calle 123', city: 'Bogota', phone: '3007654321' },
    payment: {
      cardNumber: VALID_CARD,
      cardHolderName: 'Juan Perez',
      expirationMonth: '12',
      expirationYear: '30',
      cvv: '123',
    },
  });

  it('GET /api/products/:id returns the seeded product', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/products/product-1')
      .expect(200);
    expect(res.body.id).toBe('product-1');
    expect(res.body.price).toBe(10000);
  });

  it('POST /api/checkout/quote returns the fees for the product', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/checkout/quote')
      .send({ productId: 'product-1' })
      .expect(201);
    expect(res.body.baseFee).toBe(10000);
    expect(res.body.deliveryFee).toBe(5000);
    expect(res.body.total).toBe(15000);
  });

  it('POST /api/checkout processes a valid card and persists the transaction', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/checkout')
      .send(baseRequest())
      .expect(201);

    expect(res.body.transactionId).toBeDefined();
    expect(res.body.status).toBe('APPROVED');
    expect(res.body.total).toBe(15000);

    // Persistencia real en Postgres: la transacción es recuperable por su id.
    const tx = await request(app.getHttpServer())
      .get(`/api/transactions/${res.body.transactionId}`)
      .expect(200);
    expect(tx.body.id).toBe(res.body.transactionId);
    expect(tx.body.status).toBe('APPROVED');
  });

  it('POST /api/checkout rejects a Luhn-invalid card with 422 (ROP)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/checkout')
      .send({
        ...baseRequest(),
        payment: { ...baseRequest().payment, cardNumber: INVALID_CARD },
      })
      .expect(422);
    expect(res.body.code).toBe('CARD_LUHN_INVALID');
  });

  it('POST /api/checkout rejects missing fields with 400', async () => {
    await request(app.getHttpServer())
      .post('/api/checkout')
      .send({ productId: 'product-1' })
      .expect(400);
  });
});
