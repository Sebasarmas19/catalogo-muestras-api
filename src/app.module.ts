import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'node:path';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { AuditoriaInterceptor } from './common/interceptors/auditoria.interceptor.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { MuestrasModule } from './muestras/muestras.module.js';

/**
 * Módulo raíz de la aplicación.
 *
 * Configura GraphQL (enfoque code-first: el esquema se genera a partir de las clases
 * decoradas y se guarda en `schema.gql`) y registra los aspectos globales,
 * que se aplican a REST y GraphQL sin tocar los controladores ni los resolvers:
 * - `ValidationPipe`: valida y transforma la entrada según los DTOs.
 * - `LoggingInterceptor`: log de cada petición.
 * - `AuditoriaInterceptor`: log de las acciones marcadas con `@Auditar()`.
 * - `HttpExceptionFilter`: formato y log de los errores REST.
 */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      path: '/graphql',
      autoSchemaFile: join(process.cwd(), 'schema.gql'),
      sortSchema: true,
      graphiql: true,
      // Apollo desactiva la introspección cuando NODE_ENV=production; se deja activa
      // para que GraphiQL pueda mostrar el esquema también en el despliegue público.
      introspection: true,
      includeStacktraceInErrorResponses: false,
    }),
    MuestrasModule,
  ],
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
