import { SetMetadata } from '@nestjs/common';

/** Clave de metadatos donde se guarda la acción a auditar. */
export const ACCION_AUDITADA = 'accion_auditada';

/**
 * Marca un método (de un controlador o resolver) para que el {@link AuditoriaInterceptor}
 * deje constancia de la acción cuando termine bien.
 *
 * @param accion Nombre de la acción, por ejemplo `'CREAR_MUESTRA'`.
 * @example
 * ```ts
 * @Post()
 * @Auditar('CREAR_MUESTRA')
 * crear(@Body() datos: CrearMuestraInput) { ... }
 * ```
 */
export const Auditar = (accion: string) => SetMetadata(ACCION_AUDITADA, accion);
