import { Module } from '@nestjs/common';
import { MuestrasModule } from './muestras/muestras.module.js';

/**
 * Módulo raíz de la aplicación.
 * Importa los módulos de funcionalidad del servidor.
 */
@Module({
  imports: [MuestrasModule],
})
export class AppModule {}
