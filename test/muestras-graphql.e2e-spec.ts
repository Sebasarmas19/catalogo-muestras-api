import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('API GraphQL /graphql (e2e)', () => {
  let app: INestApplication<App>;

  /** Envía una operación GraphQL y devuelve el cuerpo de la respuesta. */
  const gql = async (query: string, variables?: Record<string, unknown>) =>
    (
      await request(app.getHttpServer())
        .post('/graphql')
        .send({ query, variables })
        .expect(200)
    ).body;

  beforeEach(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication({ logger: false });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('consulta las muestras con filtro', async () => {
    const { data } = await gql(
      `{ muestras(filtro: { propiedad: Organic }) { titulo propiedades } }`,
    );
    expect(data.muestras.length).toBeGreaterThan(0);
    expect(
      data.muestras.every((m: { propiedades: string[] }) =>
        m.propiedades.includes('Organic'),
      ),
    ).toBe(true);
  });

  it('hace el ciclo completo con mutaciones', async () => {
    const creada = await gql(
      `mutation ($datos: CrearMuestraInput!) { crearMuestra(datos: $datos) { id estado sector } }`,
      {
        datos: {
          titulo: 'Gas verde',
          descripcion: 'Nube volátil con trazas orgánicas',
          propiedades: ['Volatile', 'Organic'],
          fechaRecoleccion: '2026-12-11T08:00:00Z',
          sector: 'CRATER_NORTE',
        },
      },
    );
    const id: string = creada.data.crearMuestra.id;
    expect(creada.data.crearMuestra.estado).toBe('Quarantined');

    const editada = await gql(
      `mutation ($id: ID!) { actualizarMuestra(id: $id, datos: { estado: Scanning }) { estado titulo propiedades } }`,
      { id },
    );
    expect(editada.data.actualizarMuestra).toEqual({
      estado: 'Scanning',
      titulo: 'Gas verde',
      propiedades: ['Volatile', 'Organic'],
    });

    await gql(`mutation ($id: ID!) { eliminarMuestra(id: $id) { id } }`, {
      id,
    });
    const buscada = await gql(`query ($id: ID!) { muestra(id: $id) { id } }`, {
      id,
    });
    expect(buscada.errors[0].message).toContain('No existe una muestra');
    expect(buscada.errors[0].extensions.code).toBe('NOT_FOUND');
    expect(buscada.errors[0].extensions.stacktrace).toBeUndefined();
  });

  it('devuelve errores de validación', async () => {
    const res = await gql(
      `mutation { crearMuestra(datos: { titulo: "", descripcion: "x", fechaRecoleccion: "2026-12-01T00:00:00Z", sector: ZONA_ABISAL }) { id } }`,
    );
    expect(res.errors[0].extensions.code).toBe('BAD_REQUEST');
    expect(res.errors[0].extensions.detalles).toContain(
      'El título es obligatorio',
    );
    expect(res.data).toBeNull();
  });
});
