import { ConsoleLogger, ConsoleLoggerOptions, LogLevel } from '@nestjs/common';
import { createWriteStream, mkdirSync, WriteStream } from 'node:fs';
import { join } from 'node:path';
import { inspect } from 'node:util';

/**
 * Logger del servidor: escribe en consola (con colores, como el de Nest)
 * y además guarda cada línea en `<LOG_DIR>/app.log` para poder revisarlas después.
 *
 * Formato de cada línea del archivo:
 * `2026-12-13T14:00:00.000Z [LOG] [Contexto] mensaje`
 */
export class AppLogger extends ConsoleLogger {
  private readonly archivo: WriteStream;

  /**
   * @param directorio Carpeta donde se guarda `app.log`. Por defecto `LOG_DIR` o `logs`.
   * @param opciones Opciones del logger de consola de Nest (niveles, colores, etc.).
   */
  constructor(
    directorio: string = process.env.LOG_DIR ?? 'logs',
    opciones: ConsoleLoggerOptions = {},
  ) {
    super(opciones);
    mkdirSync(directorio, { recursive: true });
    this.archivo = createWriteStream(join(directorio, 'app.log'), {
      flags: 'a',
    });
  }

  /**
   * Imprime en consola (comportamiento normal de Nest) y añade la misma información al archivo.
   * Nest llama a este método para todos los niveles: log, error, warn, debug, verbose y fatal.
   */
  protected override printMessages(
    messages: unknown[],
    context = '',
    logLevel: LogLevel = 'log',
    writeStreamType?: 'stdout' | 'stderr',
    errorStack?: unknown,
    params?: Record<string, any>,
  ): void {
    super.printMessages(
      messages,
      context,
      logLevel,
      writeStreamType,
      errorStack,
      params,
    );

    const fecha = new Date().toISOString();
    const nivel = logLevel.toUpperCase();
    const contexto = context ? ` [${context}]` : '';
    for (const mensaje of messages) {
      this.archivo.write(
        `${fecha} [${nivel}]${contexto} ${this.aTexto(mensaje)}\n`,
      );
    }
    if (errorStack) {
      this.archivo.write(`${this.aTexto(errorStack)}\n`);
    }
  }

  /** Convierte cualquier mensaje en una sola línea de texto legible. */
  private aTexto(mensaje: unknown): string {
    if (typeof mensaje === 'string') return mensaje;
    if (mensaje instanceof Error) return mensaje.stack ?? mensaje.message;
    return inspect(mensaje, { depth: 4, breakLength: Infinity });
  }
}
