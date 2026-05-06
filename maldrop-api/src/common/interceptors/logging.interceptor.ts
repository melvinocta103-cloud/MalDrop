// FILE: src/common/interceptors/logging.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);
  private readonly isProduction: boolean;

  constructor(private readonly configService: ConfigService) {
    this.isProduction = this.configService.get<string>('nodeEnv') === 'production';
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url, requestId } = request;
    const userId = (request as Request & { user?: { sub?: string } }).user?.sub || 'anonymous';
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const statusCode = context.switchToHttp().getResponse().statusCode;

          // Production: only log slow requests and errors
          if (this.isProduction) {
            if (statusCode >= 400 || duration > 3000) {
              this.logger.log(
                `[${requestId}] ${method} ${url} → ${statusCode} (${duration}ms) user=${userId}`,
              );
            }
          } else {
            this.logger.log(
              `[${requestId}] ${method} ${url} → ${statusCode} (${duration}ms) user=${userId}`,
            );
          }
        },
        error: () => {
          const duration = Date.now() - startTime;
          this.logger.warn(
            `[${requestId}] ${method} ${url} → ERROR (${duration}ms) user=${userId}`,
          );
        },
      }),
    );
  }
}
