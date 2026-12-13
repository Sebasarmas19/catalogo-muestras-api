import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AppLogger } from './common/logger/app-logger.js';

/**
 * Punto de entrada: carga `.env` (si existe), crea la aplicación Nest con el
 * logger que escribe a archivo y la pone a escuchar en `PORT` (3000 por defecto).
 */
async function bootstrap(): Promise<void> {
  try {
    process.loadEnvFile();
  } catch {
    // Sin archivo .env: se usan las variables del sistema o los valores por defecto.
  }

  const logger = new AppLogger();
  const app = await NestFactory.create(AppModule, { logger });
  app.enableShutdownHooks();

  const puerto = Number(process.env.PORT ?? 3000);
  await app.listen(puerto);
  logger.log(`Servidor escuchando en http://localhost:${puerto}`, 'Bootstrap');
}
await bootstrap();
