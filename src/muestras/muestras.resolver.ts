import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auditar } from '../common/decorators/auditar.decorator.js';
import { ActualizarMuestraInput } from './dto/actualizar-muestra.input.js';
import { CrearMuestraInput } from './dto/crear-muestra.input.js';
import { FiltroMuestrasInput } from './dto/filtro-muestras.input.js';
import { Muestra } from './entities/muestra.entity.js';
import { MuestrasService } from './muestras.service.js';

/**
 * API GraphQL del catálogo de muestras, disponible en `/graphql`.
 * Usa el mismo {@link MuestrasService} que la API REST, así ambas dan los mismos resultados.
 */
@Resolver(() => Muestra)
export class MuestrasResolver {
  constructor(private readonly muestrasService: MuestrasService) {}

  /**
   * Lista las muestras, con filtros opcionales.
   * @example
   * ```graphql
   * query { muestras(filtro: { sector: ZONA_ABISAL }) { id titulo estado } }
   * ```
   */
  @Query(() => [Muestra], {
    description: 'Lista las muestras, con filtros opcionales',
  })
  muestras(
    @Args('filtro', { type: () => FiltroMuestrasInput, nullable: true })
    filtro?: FiltroMuestrasInput,
  ): Muestra[] {
    return this.muestrasService.listar(filtro ?? {});
  }

  /** Obtiene una muestra por su id. Devuelve un error NOT_FOUND si no existe. */
  @Query(() => Muestra, { description: 'Obtiene una muestra por su id' })
  muestra(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Muestra {
    return this.muestrasService.obtener(id);
  }

  /**
   * Registra una muestra nueva.
   * @example
   * ```graphql
   * mutation {
   *   crearMuestra(datos: {
   *     titulo: "Geoda", descripcion: "Roca hueca", propiedades: [Crystalline],
   *     fechaRecoleccion: "2026-12-10T12:00:00Z", sector: SUBSUELO_ALPHA
   *   }) { id estado }
   * }
   * ```
   */
  @Mutation(() => Muestra, { description: 'Registra una muestra nueva' })
  @Auditar('CREAR_MUESTRA')
  crearMuestra(@Args('datos') datos: CrearMuestraInput): Muestra {
    return this.muestrasService.crear(datos);
  }

  /** Modifica solo los campos enviados de una muestra. */
  @Mutation(() => Muestra, {
    description: 'Modifica los campos enviados de una muestra',
  })
  @Auditar('ACTUALIZAR_MUESTRA')
  actualizarMuestra(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('datos') datos: ActualizarMuestraInput,
  ): Muestra {
    return this.muestrasService.actualizar(id, datos);
  }

  /** Elimina una muestra y la devuelve. */
  @Mutation(() => Muestra, { description: 'Elimina una muestra y la devuelve' })
  @Auditar('ELIMINAR_MUESTRA')
  eliminarMuestra(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Muestra {
    return this.muestrasService.eliminar(id);
  }
}
