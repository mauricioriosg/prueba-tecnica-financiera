import { getDatabaseConfig } from './database.config';

describe('getDatabaseConfig', () => {
  const ORIGINAL_ENV = process.env;

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  it('falls back to defaults when env is unset', () => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.DB_HOST;
    delete process.env.DB_PORT;
    delete process.env.DB_USER;
    delete process.env.DB_PASSWORD;
    delete process.env.DB_NAME;

    const config = getDatabaseConfig();
    expect(config).toEqual({
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'pruebafinaciera',
    });
  });

  it('reads values from env', () => {
    process.env = {
      ...ORIGINAL_ENV,
      DB_HOST: 'db.example.com',
      DB_PORT: '6543',
      DB_USER: 'app',
      DB_PASSWORD: 'secret',
      DB_NAME: 'shop',
    };

    const config = getDatabaseConfig();
    expect(config).toEqual({
      host: 'db.example.com',
      port: 6543,
      username: 'app',
      password: 'secret',
      database: 'shop',
    });
  });
});
