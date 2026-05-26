import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Something went wrong';
    let errorCode = 'INTERNAL_SERVER_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;
      
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        message = Array.isArray(res.message) ? res.message.join(', ') : (res.message || exception.message);
        errorCode = res.error ? res.error.toUpperCase().replace(/\s+/g, '_') : 'BAD_REQUEST';
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      errorCode = 'BAD_REQUEST';
    }

    response.status(status).json({
      success: false,
      message,
      error_code: errorCode,
    });
  }
}
