import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { Auditar } from '../common/decorators/auditar.decorator.js';
import { RespuestaEstandarInterceptor } from '../common/interceptors/respuesta-estandar.interceptor.js';
import { ActualizarMuestraInput } from './dto/actualizar-muestra.input.js';
import { CrearMuestraInput } from './dto/crear-muestra.input.js';
import { FiltroMuestrasInput } from './dto/filtro-muestras.input.js';
import { Muestra } from './entities/muestra.entity.js';
import { EstadoMuestra } from './enums/estado-muestra.enum.js';
import { PropiedadMuestra } from './enums/propiedad-muestra.enum.js';
import {
  NOMBRE_SECTOR,
  SectorExploracion,
} from './enums/sector-exploracion.enum.js';
import { MuestrasService } from './muestras.service.js';

/** Valores válidos de cada campo enumerado, para construir formularios. */
export interface OpcionesMuestra {
  estados: EstadoMuestra[];
  propiedades: PropiedadMuestra[];
  sectores: { valor: SectorExploracion; nombre: string }[];
}

/**
 * API REST del catálogo de muestras, bajo `/api/muestras`.
 *
 * Todas las respuestas exitosas llegan como `{ ok: true, data, timestamp }`
 * gracias a {@link RespuestaEstandarInterceptor}.
 */
@Controller('api/muestras')
@UseInterceptors(RespuestaEstandarInterceptor)
export class MuestrasController {
  constructor(private readonly muestrasService: MuestrasService) {}

  /**
   * `GET /api/muestras` — lista las muestras, con filtros opcionales por query string.
   * @example GET /api/muestras?estado=Scanning&sector=ZONA_ABISAL&propiedad=Organic&texto=cristal
   */
  @Get()
  listar(@Query() filtro: FiltroMuestrasInput): Muestra[] {
    return this.muestrasService.listar(filtro);
  }

  /**
   * `GET /api/muestras/opciones` — valores permitidos de estado, propiedades y sector.
   */
  @Get('opciones')
  opciones(): OpcionesMuestra {
    return {
      estados: Object.values(EstadoMuestra),
      propiedades: Object.values(PropiedadMuestra),
      sectores: Object.values(SectorExploracion).map((valor) => ({
        valor,
        nombre: NOMBRE_SECTOR[valor],
      })),
    };
  }

  /**
   * `GET /api/muestras/:id` — obtiene una muestra.
   * Responde 400 si el id no es un UUID y 404 si no existe.
   */
  @Get(':id')
  obtener(@Param('id', ParseUUIDPipe) id: string): Muestra {
    return this.muestrasService.obtener(id);
  }

  /**
   * `POST /api/muestras` — registra una muestra. Responde 201 con la muestra creada
   * o 400 con la lista de errores de validación.
   */
  @Post()
  @Auditar('CREAR_MUESTRA')
  crear(@Body() datos: CrearMuestraInput): Muestra {
    return this.muestrasService.crear(datos);
  }

  /**
   * `PATCH /api/muestras/:id` — modifica solo los campos enviados.
   */
  @Patch(':id')
  @Auditar('ACTUALIZAR_MUESTRA')
  actualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() cambios: ActualizarMuestraInput,
  ): Muestra {
    return this.muestrasService.actualizar(id, cambios);
  }

  /**
   * `DELETE /api/muestras/:id` — elimina la muestra y la devuelve.
   */
  @Delete(':id')
  @Auditar('ELIMINAR_MUESTRA')
  eliminar(@Param('id', ParseUUIDPipe) id: string): Muestra {
    return this.muestrasService.eliminar(id);
  }
}
