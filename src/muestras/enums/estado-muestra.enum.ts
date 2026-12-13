import { registerEnumType } from '@nestjs/graphql';

/**
 * Estado del ciclo de vida de una muestra dentro de la base científica.
 */
export enum EstadoMuestra {
  /** Aislada mientras se descarta que sea peligrosa. */
  Quarantined = 'Quarantined',
  /** En proceso de análisis en el laboratorio. */
  Scanning = 'Scanning',
  /** Analizada y registrada formalmente en el catálogo. */
  Cataloged = 'Cataloged',
  /** Retirada del inventario activo. */
  Decommissioned = 'Decommissioned',
}

registerEnumType(EstadoMuestra, {
  name: 'EstadoMuestra',
  description: 'Estado actual de la muestra',
});
