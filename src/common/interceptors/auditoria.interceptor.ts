import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { ACCION_AUDITADA } from '../decorators/auditar.decorator.js';

/**
 * Aspecto de auditoría: cuando un método marcado con `@Auditar('ACCION')` termina bien,
 * registra qué se hizo, sobre qué registro y desde qué API.
 * Los métodos sin el decorador pasan sin cambios.
 *
 * Ejemplo de log: `ELIMINAR_MUESTRA id=3f2a... vía rest`
 */
@Injectable()
export class AuditoriaInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Auditoria');

  constructor(private readonly reflector: Reflector) {}

  /** @inheritdoc */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const accion = this.reflector.get<string | undefined>(
      ACCION_AUDITADA,
      context.getHandler(),
    );
    if (!accion) {
      return next.handle();
    }

    const via = context.getType() === 'http' ? 'rest' : context.getType();
    return next.handle().pipe(
      tap((resultado) => {
        this.logger.log(`${accion} id=${this.extraerId(resultado)} vía ${via}`);
      }),
    );
  }

  /**
   * Obtiene el id del registro afectado. En REST la respuesta ya puede venir envuelta
   * por `RespuestaEstandarInterceptor` (`{ ok, data }`), porque los interceptores del
   * controlador se ejecutan dentro de los globales; por eso se busca también en `data`.
   */
  private extraerId(resultado: unknown): string {
    const valor = resultado as
      { id?: string; data?: { id?: string } } | undefined;
    return valor?.id ?? valor?.data?.id ?? '-';
  }
}
