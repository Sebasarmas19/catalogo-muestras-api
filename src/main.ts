import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

/**
 * Punto de entrada: crea la aplicación Nest y la pone a escuchar en `PORT`.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
