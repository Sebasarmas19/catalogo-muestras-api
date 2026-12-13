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
  @IsString({ message: 'El título debe ser texto' })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(120, { message: 'El título admite como máximo 120 caracteres' })
  titulo: string;

  /** Detalle de lo observado (1 a 2000 caracteres). */
  @Field()
  @IsString({ message: 'La descripción debe ser texto' })
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(2000, {
    message: 'La descripción admite como máximo 2000 caracteres',
  })
  descripcion: string;

  /** Estado inicial. Si no se envía, la muestra entra en cuarentena. */
  @Field(() => EstadoMuestra, { nullable: true })
  @IsOptional()
  @IsEnum(EstadoMuestra, {
    message: `El estado debe ser uno de: ${Object.values(EstadoMuestra).join(', ')}`,
  })
  estado?: EstadoMuestra;

  /** Propiedades detectadas, sin repetir. Si no se envía al crear, queda vacía. */
  @Field(() => [PropiedadMuestra], { nullable: true })
  @IsOptional()
  @IsArray({ message: 'Las propiedades deben enviarse como una lista' })
  @ArrayUnique({ message: 'Las propiedades no se pueden repetir' })
  @IsEnum(PropiedadMuestra, {
    each: true,
    message: `Cada propiedad debe ser una de: ${Object.values(PropiedadMuestra).join(', ')}`,
  })
  propiedades?: PropiedadMuestra[];

  /** Fecha de recolección; no puede estar en el futuro. */
  @Field()
  @Type(() => Date)
  @IsDate({
    message: 'La fecha de recolección debe ser una fecha válida (ISO 8601)',
  })
  @MaxDate(() => new Date(), {
    message: 'La fecha de recolección no puede estar en el futuro',
  })
  fechaRecoleccion: Date;

  /** Sector o bioma de exploración. */
  @Field(() => SectorExploracion)
  @IsEnum(SectorExploracion, {
    message: `El sector debe ser uno de: ${Object.values(SectorExploracion).join(', ')}`,
  })
  sector: SectorExploracion;
}
