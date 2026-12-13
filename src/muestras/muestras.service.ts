import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ActualizarMuestraInput } from './dto/actualizar-muestra.input.js';
import { CrearMuestraInput } from './dto/crear-muestra.input.js';
import { FiltroMuestrasInput } from './dto/filtro-muestras.input.js';
import { Muestra } from './entities/muestra.entity.js';
import { EstadoMuestra } from './enums/estado-muestra.enum.js';
import { MUESTRAS_INICIALES } from './muestras.seed.js';
import { MuestrasRepository } from './muestras.repository.js';

/**
 * Reglas de negocio del catálogo de muestras.
 * Lo usan por igual el controlador REST y el resolver GraphQL, así ambas APIs
 * se comportan exactamente igual.
 */
@Injectable()
export class MuestrasService implements OnModuleInit {
  private readonly logger = new Logger(MuestrasService.name);

  constructor(private readonly repositorio: MuestrasRepository) {}

  /** Carga las muestras de ejemplo al iniciar el módulo. */
  onModuleInit(): void {
    MUESTRAS_INICIALES.forEach((datos) => this.crear(datos));
    this.logger.log(
      `Catálogo inicializado con ${MUESTRAS_INICIALES.length} muestras de ejemplo`,
    );
  }

  /**
   * Lista las muestras que cumplen todos los filtros recibidos.
   * @param filtro Filtros opcionales por estado, sector, propiedad y texto.
   * @returns Muestras que coinciden, de la más reciente a la más antigua.
   */
  listar(filtro: FiltroMuestrasInput = {}): Muestra[] {
    const texto = filtro.texto?.trim().toLowerCase();
    return this.repositorio
      .buscarTodas()
      .filter((m) => !filtro.estado || m.estado === filtro.estado)
      .filter((m) => !filtro.sector || m.sector === filtro.sector)
      .filter(
        (m) => !filtro.propiedad || m.propiedades.includes(filtro.propiedad),
      )
      .filter(
        (m) =>
          !texto ||
          m.titulo.toLowerCase().includes(texto) ||
          m.descripcion.toLowerCase().includes(texto),
      );
  }

  /**
   * Obtiene una muestra por su identificador.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  obtener(id: string): Muestra {
    const muestra = this.repositorio.buscarPorId(id);
    if (!muestra) {
      throw new NotFoundException(`No existe una muestra con id "${id}"`);
    }
    return muestra;
  }

  /**
   * Registra una muestra nueva. Si no se indica estado, entra en cuarentena.
   * @param datos Datos validados de la muestra.
   * @returns La muestra creada, con su id y fechas de registro.
   */
  crear(datos: CrearMuestraInput): Muestra {
    const ahora = new Date();
    const muestra: Muestra = {
      id: randomUUID(),
      titulo: datos.titulo.trim(),
      descripcion: datos.descripcion.trim(),
      estado: datos.estado ?? EstadoMuestra.Quarantined,
      propiedades: [...new Set(datos.propiedades ?? [])],
      fechaRecoleccion: new Date(datos.fechaRecoleccion),
      sector: datos.sector,
      creadoEn: ahora,
      actualizadoEn: ahora,
    };
    return this.repositorio.guardar(muestra);
  }

  /**
   * Modifica solo los campos enviados de una muestra existente.
   * @param id Identificador de la muestra.
   * @param cambios Campos a modificar.
   * @returns La muestra actualizada.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  actualizar(id: string, cambios: ActualizarMuestraInput): Muestra {
    const actual = this.obtener(id);
    // `??` conserva el valor actual cuando el campo no se envía (undefined) o llega como null.
    const actualizada: Muestra = {
      id: actual.id,
      titulo: (cambios.titulo ?? actual.titulo).trim(),
      descripcion: (cambios.descripcion ?? actual.descripcion).trim(),
      estado: cambios.estado ?? actual.estado,
      propiedades: [...new Set(cambios.propiedades ?? actual.propiedades)],
      fechaRecoleccion: cambios.fechaRecoleccion
        ? new Date(cambios.fechaRecoleccion)
        : actual.fechaRecoleccion,
      sector: cambios.sector ?? actual.sector,
      creadoEn: actual.creadoEn,
      actualizadoEn: new Date(),
    };
    return this.repositorio.guardar(actualizada);
  }

  /**
   * Elimina una muestra del catálogo.
   * @param id Identificador de la muestra.
   * @returns La muestra que se eliminó.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  eliminar(id: string): Muestra {
    const muestra = this.obtener(id);
    this.repositorio.eliminar(id);
    return muestra;
  }
}
