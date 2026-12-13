import { Module } from '@nestjs/common';
import { MuestrasController } from './muestras.controller.js';
import { MuestrasRepository } from './muestras.repository.js';
import { MuestrasService } from './muestras.service.js';

/**
 * Módulo del catálogo de muestras: agrupa la API REST, el almacenamiento y las reglas de negocio.
 */
@Module({
  controllers: [MuestrasController],
  providers: [MuestrasRepository, MuestrasService],
  exports: [MuestrasService],
})
export class MuestrasModule {}
