// FILE: src/common/filters/global-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ValidationErrorResponse {
  statusCode: number;
  message: string[] | string;
  error: string;
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Invalid request. Check your input and try again.',
  401: 'Please sign in to continue.',
  403: 'You do not have permission to do this.',
  404: 'This resource does not exist.',
  409: 'A conflict occurred. Please try again.',
  422: 'Validation failed.',
  429: 'Too many requests. Please slow down.',
  500: 'Something went wrong on our end. Please try again.',
  503: 'Service temporarily unavailable.',
};

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const requestId = request.requestId || 'unknown';
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let clientMessage = STATUS_MESSAGES[500];
    let fields: Record<string, string> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Handle class-validator validation errors
      if (status === HttpStatus.BAD_REQUEST && typeof exceptionResponse === 'object') {
        const validationResponse = exceptionResponse as ValidationErrorResponse;
        if (Array.isArray(validationResponse.message)) {
          status = HttpStatus.UNPROCESSABLE_ENTITY;
          clientMessage = 'Validation failed.';
          fields = this.parseValidationErrors(validationResponse.message);
        } else {
          clientMessage =
            STATUS_MESSAGES[status] || (validationResponse.message as string) || clientMessage;
        }
      } else {
        clientMessage = STATUS_MESSAGES[status] || exception.message || clientMessage;

        // For auth-specific errors, preserve the exact message
        if (status === HttpStatus.UNAUTHORIZED || status === HttpStatus.CONFLICT) {
          const msg =
            typeof exceptionResponse === 'object'
              ? (exceptionResponse as { message?: string }).message
              : exceptionResponse;
          if (typeof msg === 'string') {
            clientMessage = msg;
          }
        }
      }
    }

    // Log server-side details
    const logPayload = {
      requestId,
      path: request.url,
      method: request.method,
      status,
      userId: (request as Request & { user?: { sub?: string } }).user?.sub || 'anonymous',
    };

    if (status >= 500) {
      this.logger.error(
        `[${requestId}] ${request.method} ${request.url} → ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
        logPayload,
      );
    } else {
      this.logger.warn(`[${requestId}] ${request.method} ${request.url} → ${status}`, logPayload);
    }

    // Build client response — never leak internals
    const body: { error: string; requestId: string; fields?: Record<string, string> } = {
      error: clientMessage,
      requestId,
    };

    if (fields) {
      body.fields = fields;
    }

    response.status(status).json(body);
  }

  private parseValidationErrors(messages: string[]): Record<string, string> {
    const fields: Record<string, string> = {};
    for (const msg of messages) {
      // class-validator messages often start with the property name
      const dotIndex = msg.indexOf(' ');
      if (dotIndex > 0) {
        const possibleField = msg.substring(0, dotIndex);
        // Check if it looks like a field name (no spaces, reasonable length)
        if (possibleField.length < 50 && !possibleField.includes(' ')) {
          fields[possibleField] = msg;
          continue;
        }
      }
      fields[msg] = msg;
    }
    return fields;
  }
}
