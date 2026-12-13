import { Field, ID, ObjectType } from '@nestjs/graphql';
import { EstadoMuestra } from '../enums/estado-muestra.enum.js';
import { PropiedadMuestra } from '../enums/propiedad-muestra.enum.js';
import { SectorExploracion } from '../enums/sector-exploracion.enum.js';

/**
 * Muestra geológica o anomalía biológica catalogada por la base científica.
 * La misma clase sirve como respuesta de la API REST y como tipo `Muestra` de GraphQL.
 */
@ObjectType({ description: 'Muestra geológica o anomalía biológica' })
export class Muestra {
  /** Identificador único (UUID v4). */
  @Field(() => ID)
  id: string;

  /** Nombre corto de la muestra. */
  @Field()
  titulo: string;

  /** Detalle de lo observado. */
  @Field()
  descripcion: string;

  /** Estado actual dentro del ciclo de análisis. */
  @Field(() => EstadoMuestra)
  estado: EstadoMuestra;

  /** Propiedades detectadas por los sensores (puede estar vacía). */
  @Field(() => [PropiedadMuestra])
  propiedades: PropiedadMuestra[];

  /** Fecha en que se recolectó la muestra. */
  @Field()
  fechaRecoleccion: Date;

  /** Sector o bioma donde se encontró. */
  @Field(() => SectorExploracion)
  sector: SectorExploracion;

  /** Fecha de creación del registro. */
  @Field()
  creadoEn: Date;

  /** Fecha de la última modificación del registro. */
  @Field()
  actualizadoEn: Date;
}
