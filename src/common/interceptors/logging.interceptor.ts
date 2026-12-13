import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { Observable, tap } from 'rxjs';

/**
 * Aspecto de logging: registra cada petición que llega a la API REST o a GraphQL,
 * con su resultado y cuánto tardó, sin que los controladores ni los resolvers
 * tengan que escribir una sola línea de log.
 *
 * - REST: `[a1b2c3d4] POST /api/muestras -> 201 (12 ms)` y agrega el header `X-Request-Id`.
 * - GraphQL: `mutation crearMuestra -> OK (8 ms)` o el error si falló.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly loggerHttp = new Logger('HTTP');
  private readonly loggerGraphql = new Logger('GraphQL');

  /** @inheritdoc */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType<GqlContextType>() === 'graphql') {
      return this.registrarGraphql(context, next);
    }
    this.registrarHttp(context);
    return next.handle();
  }

  /**
   * Registra la petición HTTP cuando la respuesta termina de enviarse,
   * así el log muestra el código de estado real (incluido el de los errores).
   */
  private registrarHttp(context: ExecutionContext): void {
    const http = context.switchToHttp();
    const peticion = http.getRequest<Request>();
    const respuesta = http.getResponse<Response>();
    const inicio = performance.now();
    const idPeticion = randomUUID().slice(0, 8);

    respuesta.setHeader('X-Request-Id', idPeticion);
    respuesta.once('finish', () => {
      const duracion = Math.round(performance.now() - inicio);
      const linea = `[${idPeticion}] ${peticion.method} ${peticion.originalUrl} -> ${respuesta.statusCode} (${duracion} ms)`;
      if (respuesta.statusCode >= 500) this.loggerHttp.error(linea);
      else if (respuesta.statusCode >= 400) this.loggerHttp.warn(linea);
      else this.loggerHttp.log(linea);
    });
  }

  /** Registra la operación GraphQL (query o mutation) y su resultado. */
  private registrarGraphql(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const info = GqlExecutionContext.create(context).getInfo<{
      parentType: { name: string };
      fieldName: string;
    }>();
    const operacion = `${info.parentType.name.toLowerCase()} ${info.fieldName}`;
    const inicio = performance.now();
    const duracion = () => Math.round(performance.now() - inicio);

    return next.handle().pipe(
      tap({
        next: () =>
          this.loggerGraphql.log(`${operacion} -> OK (${duracion()} ms)`),
        error: (error: Error) =>
          this.loggerGraphql.warn(
            `${operacion} -> ERROR "${error.message}" (${duracion()} ms)`,
          ),
      }),
    );
  }
}
