import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

/** Forma de toda respuesta de error de la API REST. */
export interface RespuestaError {
  ok: false;
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

/**
 * Manejo centralizado de errores HTTP.
 *
 * - Responde siempre con la forma {@link RespuestaError}.
 * - Los errores 5xx se registran con su stack trace; los 4xx como advertencia breve.
 * - En GraphQL no interviene: devuelve la excepción para que Apollo la formatee.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errores');

  /** @inheritdoc */
  catch(excepcion: unknown, host: ArgumentsHost): unknown {
    if (host.getType() !== 'http') {
      return excepcion;
    }

    const http = host.switchToHttp();
    const peticion = http.getRequest<Request>();
    const respuesta = http.getResponse<Response>();

    const statusCode =
      excepcion instanceof HttpException ? excepcion.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const { error, message } = this.extraerDetalle(excepcion, statusCode);

    if (statusCode >= 500) {
      this.logger.error(
        `${peticion.method} ${peticion.originalUrl}: ${String(message)}`,
        excepcion instanceof Error ? excepcion.stack : undefined,
      );
    } else {
      this.logger.warn(`${peticion.method} ${peticion.originalUrl}: ${String(message)}`);
    }

    const cuerpo: RespuestaError = {
      ok: false,
      statusCode,
      error,
      message,
      path: peticion.originalUrl,
      timestamp: new Date().toISOString(),
    };
    respuesta.status(statusCode).json(cuerpo);
    return undefined;
  }

  /**
   * Obtiene el nombre del error y el mensaje para el cliente.
   * En errores 500 no se expone el detalle interno.
   */
  private extraerDetalle(
    excepcion: unknown,
    statusCode: number,
  ): { error: string; message: string | string[] } {
    if (!(excepcion instanceof HttpException)) {
      return { error: 'Internal Server Error', message: 'Error interno del servidor' };
    }
    const cuerpo = excepcion.getResponse();
    if (typeof cuerpo === 'string') {
      return { error: excepcion.name, message: cuerpo };
    }
    const { error, message } = cuerpo as { error?: string; message?: string | string[] };
    return {
      error: error ?? HttpStatus[statusCode] ?? excepcion.name,
      message: message ?? excepcion.message,
    };
  }
}
