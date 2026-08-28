import { ApplicationError } from './application.error';

describe('ApplicationError', () => {
  it('captures message, code and default statusCode', () => {
    const error = new ApplicationError('boom', 'BOOM');
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('boom');
    expect(error.code).toBe('BOOM');
    expect(error.statusCode).toBe(400);
    expect(error.name).toBe('ApplicationError');
  });

  it('honors an explicit statusCode', () => {
    const error = new ApplicationError('nope', 'NOPE', 404);
    expect(error.statusCode).toBe(404);
  });
});
