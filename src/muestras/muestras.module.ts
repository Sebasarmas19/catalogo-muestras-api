import { Module } from '@nestjs/common';
import { MuestrasRepository } from './muestras.repository.js';
import { MuestrasService } from './muestras.service.js';

/**
 * Módulo del catálogo de muestras: agrupa el modelo, el almacenamiento y las reglas de negocio.
 */
@Module({
  providers: [MuestrasRepository, MuestrasService],
  exports: [MuestrasService],
})
export class MuestrasModule {}
