import { Module } from '@nestjs/common';
import { MuestrasController } from './muestras.controller.js';
import { MuestrasRepository } from './muestras.repository.js';
import { MuestrasResolver } from './muestras.resolver.js';
import { MuestrasService } from './muestras.service.js';

/**
 * Módulo del catálogo de muestras: agrupa la API REST, la API GraphQL, el almacenamiento y las reglas de negocio.
 */
@Module({
  controllers: [MuestrasController],
  providers: [MuestrasRepository, MuestrasService, MuestrasResolver],
  exports: [MuestrasService],
})
export class MuestrasModule {}
