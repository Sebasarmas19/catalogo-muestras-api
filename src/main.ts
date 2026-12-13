import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { AppModule } from './app.module.js';
import { AppLogger } from './common/logger/app-logger.js';

/**
 * Punto de entrada: carga `.env` (si existe), crea la aplicación Nest con el
 * logger que escribe a archivo, sirve la interfaz web de `public/` en `/`
 * y la pone a escuchar en `PORT` (3000 por defecto).
 */
async function bootstrap(): Promise<void> {
  try {
    process.loadEnvFile();
  } catch {
    // Sin archivo .env: se usan las variables del sistema o los valores por defecto.
  }

  const logger = new AppLogger();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger,
  });
  app.useStaticAssets(join(import.meta.dirname, '..', 'public'));
  app.enableShutdownHooks();

  const puerto = Number(process.env.PORT ?? 3000);
  await app.listen(puerto);
  logger.log(`Interfaz web:  http://localhost:${puerto}`, 'Bootstrap');
  logger.log(
    `API REST:      http://localhost:${puerto}/api/muestras`,
    'Bootstrap',
  );
  logger.log(`API GraphQL:   http://localhost:${puerto}/graphql`, 'Bootstrap');
}
await bootstrap();
