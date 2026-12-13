import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { EstadoMuestra } from '../enums/estado-muestra.enum.js';
import { PropiedadMuestra } from '../enums/propiedad-muestra.enum.js';
import { SectorExploracion } from '../enums/sector-exploracion.enum.js';

/**
 * Filtros opcionales para listar muestras.
 * En REST llegan como query string (`?estado=Scanning&sector=ZONA_ABISAL`)
 * y en GraphQL como argumento `filtro` de la consulta `muestras`.
 */
@InputType({ description: 'Filtros para listar muestras' })
export class FiltroMuestrasInput {
  /** Solo muestras en este estado. */
  @Field(() => EstadoMuestra, { nullable: true })
  @IsOptional()
  @IsEnum(EstadoMuestra)
  estado?: EstadoMuestra;

  /** Solo muestras de este sector. */
  @Field(() => SectorExploracion, { nullable: true })
  @IsOptional()
  @IsEnum(SectorExploracion)
  sector?: SectorExploracion;

  /** Solo muestras que tengan esta propiedad detectada. */
  @Field(() => PropiedadMuestra, { nullable: true })
  @IsOptional()
  @IsEnum(PropiedadMuestra)
  propiedad?: PropiedadMuestra;

  /** Texto a buscar en el título o la descripción (sin distinguir mayúsculas). */
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  texto?: string;
}
