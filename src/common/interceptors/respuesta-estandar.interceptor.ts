import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

/** Forma de toda respuesta exitosa de la API REST. */
export interface RespuestaEstandar<T> {
  ok: true;
  data: T;
  timestamp: string;
}

/**
 * Aspecto de formato: envuelve la respuesta de cada endpoint REST en
 * `{ ok: true, data, timestamp }`, para que el cliente siempre reciba la misma forma.
 * Los errores tienen su forma equivalente en `HttpExceptionFilter` (`ok: false`).
 *
 * Se aplica solo a los controladores REST con `@UseInterceptors(RespuestaEstandarInterceptor)`;
 * GraphQL ya tiene su propio formato `{ data, errors }`.
 */
@Injectable()
export class RespuestaEstandarInterceptor<T> implements NestInterceptor<
  T,
  RespuestaEstandar<T>
> {
  /** @inheritdoc */
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<RespuestaEstandar<T>> {
    return next
      .handle()
      .pipe(
        map((data) => ({
          ok: true as const,
          data,
          timestamp: new Date().toISOString(),
        })),
      );
  }
}
