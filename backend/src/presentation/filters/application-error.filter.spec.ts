import { ApplicationErrorFilter } from './application-error.filter';
import { ApplicationError } from '../../application/errors/application.error';

describe('ApplicationErrorFilter', () => {
  it('writes the error code and message with the proper status code', () => {
    const filter = new ApplicationErrorFilter();
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const response = { status };
    const host = {
      switchToHttp: () => ({ getResponse: () => response }),
    } as any;

    const exception = new ApplicationError('boom', 'BOOM', 409);
    filter.catch(exception, host);

    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith({ code: 'BOOM', message: 'boom' });
  });
});
