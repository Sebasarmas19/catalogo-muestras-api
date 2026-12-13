import { Injectable } from '@nestjs/common';
import { Muestra } from './entities/muestra.entity.js';

/**
 * Almacenamiento en memoria de las muestras.
 *
 * Aísla el "dónde se guardan los datos" del resto de la aplicación: si más adelante
 * se usa una base de datos, solo cambia esta clase y el servicio queda igual.
 * Devuelve copias para que nadie modifique los registros guardados por accidente.
 */
@Injectable()
export class MuestrasRepository {
  private readonly muestras = new Map<string, Muestra>();

  /**
   * Devuelve todas las muestras, de la más reciente a la más antigua según su fecha de recolección.
   * @returns Copia de cada muestra guardada.
   */
  buscarTodas(): Muestra[] {
    return [...this.muestras.values()]
      .sort(
        (a, b) => b.fechaRecoleccion.getTime() - a.fechaRecoleccion.getTime(),
      )
      .map((muestra) => structuredClone(muestra));
  }

  /**
   * Busca una muestra por su identificador.
   * @param id Identificador de la muestra.
   * @returns Copia de la muestra, o `undefined` si no existe.
   */
  buscarPorId(id: string): Muestra | undefined {
    const muestra = this.muestras.get(id);
    return muestra ? structuredClone(muestra) : undefined;
  }

  /**
   * Inserta o reemplaza una muestra.
   * @param muestra Muestra completa a guardar.
   * @returns Copia de la muestra guardada.
   */
  guardar(muestra: Muestra): Muestra {
    this.muestras.set(muestra.id, structuredClone(muestra));
    return structuredClone(muestra);
  }

  /**
   * Elimina una muestra.
   * @param id Identificador de la muestra.
   * @returns `true` si existía y se eliminó.
   */
  eliminar(id: string): boolean {
    return this.muestras.delete(id);
  }
}
