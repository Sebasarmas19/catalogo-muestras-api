import { registerEnumType } from '@nestjs/graphql';

/**
 * Propiedades que los sensores pueden detectar en una muestra.
 * Una muestra puede tener varias a la vez.
 */
export enum PropiedadMuestra {
  Radioactive = 'Radioactive',
  Organic = 'Organic',
  Crystalline = 'Crystalline',
  Volatile = 'Volatile',
}

registerEnumType(PropiedadMuestra, {
  name: 'PropiedadMuestra',
  description: 'Propiedad detectada en la muestra',
});
