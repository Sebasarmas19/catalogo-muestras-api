import { InputType, PartialType } from '@nestjs/graphql';
import { CrearMuestraInput } from './crear-muestra.input.js';

/**
 * Datos para editar una muestra. Todos los campos son opcionales:
 * solo se cambian los que se envían. Hereda las validaciones de {@link CrearMuestraInput}.
 */
@InputType({ description: 'Campos a modificar de una muestra' })
export class ActualizarMuestraInput extends PartialType(CrearMuestraInput) {}
