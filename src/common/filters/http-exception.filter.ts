import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { GraphQLError } from 'graphql';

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
 * - En GraphQL convierte la excepción en un `GraphQLError` con un código legible
 *   (`NOT_FOUND`, `BAD_REQUEST`...) en lugar de `INTERNAL_SERVER_ERROR`.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errores');

  /** @inheritdoc */
  catch(excepcion: unknown, host: ArgumentsHost): unknown {
    if (host.getType() !== 'http') {
      return this.aErrorGraphql(excepcion);
    }

    const http = host.switchToHttp();
    const peticion = http.getRequest<Request>();
    const respuesta = http.getResponse<Response>();

    const statusCode =
      excepcion instanceof HttpException
        ? excepcion.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const { error, message } = this.extraerDetalle(excepcion, statusCode);

    if (statusCode >= 500) {
      this.logger.error(
        `${peticion.method} ${peticion.originalUrl}: ${String(message)}`,
        excepcion instanceof Error ? excepcion.stack : undefined,
      );
    } else {
      this.logger.warn(
        `${peticion.method} ${peticion.originalUrl}: ${String(message)}`,
      );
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
   * Convierte una excepción HTTP de Nest en un error de GraphQL con código y detalle.
   * Las demás excepciones se devuelven tal cual para que Apollo las trate como error interno.
   */
  private aErrorGraphql(excepcion: unknown): unknown {
    if (!(excepcion instanceof HttpException)) {
      return excepcion;
    }
    const statusCode = excepcion.getStatus();
    const { message } = this.extraerDetalle(excepcion, statusCode);
    const codigo = String(HttpStatus[statusCode] ?? 'ERROR');
    return new GraphQLError(
      Array.isArray(message) ? message.join('. ') : message,
      {
        extensions: {
          code: codigo,
          statusCode,
          ...(Array.isArray(message) ? { detalles: message } : {}),
        },
      },
    );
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
      return {
        error: 'Internal Server Error',
        message: 'Error interno del servidor',
      };
    }
    const cuerpo = excepcion.getResponse();
    if (typeof cuerpo === 'string') {
      return { error: excepcion.name, message: cuerpo };
    }
    const { error, message } = cuerpo as {
      error?: string;
      message?: string | string[];
    };
    return {
      error: error ?? HttpStatus[statusCode] ?? excepcion.name,
      message: message ?? excepcion.message,
    };
  }
}
