import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { AuditoriaInterceptor } from './common/interceptors/auditoria.interceptor.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { MuestrasModule } from './muestras/muestras.module.js';

/**
 * Módulo raíz de la aplicación.
 *
 * Además de importar los módulos de funcionalidad, registra los aspectos globales
 * (se aplican a REST y GraphQL sin tocar los controladores):
 * - `ValidationPipe`: valida y transforma la entrada según los DTOs.
 * - `LoggingInterceptor`: log de cada petición.
 * - `AuditoriaInterceptor`: log de las acciones marcadas con `@Auditar()`.
 * - `HttpExceptionFilter`: formato y log de los errores REST.
 */
@Module({
  imports: [MuestrasModule],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: AuditoriaInterceptor },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
