import { EstadoMuestra } from './enums/estado-muestra.enum.js';
import { PropiedadMuestra } from './enums/propiedad-muestra.enum.js';
import { SectorExploracion } from './enums/sector-exploracion.enum.js';
import { CrearMuestraInput } from './dto/crear-muestra.input.js';

/**
 * Muestras de ejemplo con las que arranca el servidor,
 * para que la interfaz y las APIs tengan datos que mostrar desde el inicio.
 */
export const MUESTRAS_INICIALES: readonly CrearMuestraInput[] = [
  {
    titulo: 'Fragmento de basalto vítreo',
    descripcion:
      'Roca volcánica con inclusiones cristalinas recolectada en el borde del cráter.',
    estado: EstadoMuestra.Cataloged,
    propiedades: [PropiedadMuestra.Crystalline],
    fechaRecoleccion: new Date('2026-11-02T14:30:00Z'),
    sector: SectorExploracion.CRATER_NORTE,
  },
  {
    titulo: 'Colonia bioluminiscente',
    descripcion:
      'Película orgánica que emite luz azul en ausencia total de radiación solar.',
    estado: EstadoMuestra.Quarantined,
    propiedades: [PropiedadMuestra.Organic, PropiedadMuestra.Volatile],
    fechaRecoleccion: new Date('2026-11-20T03:10:00Z'),
    sector: SectorExploracion.ZONA_ABISAL,
  },
  {
    titulo: 'Núcleo de mineral emisor',
    descripcion:
      'Mineral denso con lecturas gamma por encima del umbral de seguridad.',
    estado: EstadoMuestra.Scanning,
    propiedades: [PropiedadMuestra.Radioactive, PropiedadMuestra.Crystalline],
    fechaRecoleccion: new Date('2026-12-01T09:45:00Z'),
    sector: SectorExploracion.SUBSUELO_ALPHA,
  },
];
