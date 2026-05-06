// FILE: src/common/interceptors/transform.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

/**
 * ResponseHeaderInterceptor — replaces the old TransformInterceptor.
 *
 * Instead of wrapping the response body in `{ data, requestId, timestamp }`,
 * this interceptor sets `X-Request-Id` and `X-Response-Time` as response
 * headers.  Controllers return their payload directly, so the frontend
 * receives the exact shape it expects without any unwrapping.
 */
@Injectable()
export class ResponseHeaderInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpCtx = context.switchToHttp();
    const request = httpCtx.getRequest<Request>();
    const response = httpCtx.getResponse<Response>();

    const requestId = request.requestId || 'unknown';
    response.setHeader('X-Request-Id', requestId);

    return next.handle().pipe(
      tap(() => {
        response.setHeader('X-Response-Time', new Date().toISOString());
      }),
    );
  }
}
