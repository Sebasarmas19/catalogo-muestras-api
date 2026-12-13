import { registerEnumType } from '@nestjs/graphql';

/**
 * Sector o bioma del planeta donde se recolectó la muestra.
 * El valor es un identificador estable; el nombre legible está en {@link NOMBRE_SECTOR}.
 */
export enum SectorExploracion {
  CRATER_NORTE = 'CRATER_NORTE',
  SUBSUELO_ALPHA = 'SUBSUELO_ALPHA',
  ZONA_ABISAL = 'ZONA_ABISAL',
}

/** Nombre legible de cada sector, para mostrar en la interfaz. */
export const NOMBRE_SECTOR: Readonly<Record<SectorExploracion, string>> = {
  [SectorExploracion.CRATER_NORTE]: 'Cráter Norte',
  [SectorExploracion.SUBSUELO_ALPHA]: 'Subsuelo Alpha',
  [SectorExploracion.ZONA_ABISAL]: 'Zona Abisal',
};

registerEnumType(SectorExploracion, {
  name: 'SectorExploracion',
  description: 'Sector o bioma de exploración',
  valuesMap: {
    CRATER_NORTE: { description: 'Cráter Norte' },
    SUBSUELO_ALPHA: { description: 'Subsuelo Alpha' },
    ZONA_ABISAL: { description: 'Zona Abisal' },
  },
});
