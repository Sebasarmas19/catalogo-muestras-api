import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxDate,
  MaxLength,
} from 'class-validator';
import { EstadoMuestra } from '../enums/estado-muestra.enum.js';
import { PropiedadMuestra } from '../enums/propiedad-muestra.enum.js';
import { SectorExploracion } from '../enums/sector-exploracion.enum.js';

/**
 * Datos para registrar una muestra nueva.
 * Se usa como body en `POST /api/muestras` y como input en la mutación `crearMuestra`,
 * así las reglas de validación son las mismas en REST y en GraphQL.
 */
@InputType({ description: 'Datos para registrar una muestra' })
export class CrearMuestraInput {
  /** Nombre corto de la muestra (1 a 120 caracteres). */
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  titulo: string;

  /** Detalle de lo observado (1 a 2000 caracteres). */
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  descripcion: string;

  /** Estado inicial. Si no se envía, la muestra entra en cuarentena. */
  @Field(() => EstadoMuestra, { nullable: true })
  @IsOptional()
  @IsEnum(EstadoMuestra)
  estado?: EstadoMuestra;

  /** Propiedades detectadas, sin repetir. Si no se envía al crear, queda vacía. */
  @Field(() => [PropiedadMuestra], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(PropiedadMuestra, { each: true })
  propiedades?: PropiedadMuestra[];

  /** Fecha de recolección; no puede estar en el futuro. */
  @Field()
  @Type(() => Date)
  @IsDate()
  @MaxDate(() => new Date(), {
    message: 'fechaRecoleccion no puede ser una fecha futura',
  })
  fechaRecoleccion: Date;

  /** Sector o bioma de exploración. */
  @Field(() => SectorExploracion)
  @IsEnum(SectorExploracion)
  sector: SectorExploracion;
}
