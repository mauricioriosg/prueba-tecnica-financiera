import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { ApplicationError } from '../../application/errors/application.error';

@Catch(ApplicationError)
export class ApplicationErrorFilter implements ExceptionFilter {
  catch(exception: ApplicationError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();

    response.status(exception.statusCode).json({
      code: exception.code,
      message: exception.message,
    });
  }
}
