import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('API REST /api/muestras (e2e)', () => {
  let app: INestApplication<App>;

  const nueva = {
    titulo: 'Geoda hueca',
    descripcion: 'Roca con cavidad interior cubierta de cristales',
    propiedades: ['Crystalline'],
    fechaRecoleccion: '2026-12-10T12:00:00Z',
    sector: 'SUBSUELO_ALPHA',
  };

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

  it('lista las muestras de ejemplo con el formato estándar', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/muestras')
      .expect(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data).toHaveLength(3);
    expect(res.headers['x-request-id']).toBeDefined();
  });

  it('hace el ciclo completo: crear, consultar, editar y eliminar', async () => {
    const servidor = app.getHttpServer();

    const creada = await request(servidor)
      .post('/api/muestras')
      .send(nueva)
      .expect(201);
    const id: string = creada.body.data.id;
    expect(creada.body.data.estado).toBe('Quarantined');

    await request(servidor)
      .get(`/api/muestras/${id}`)
      .expect(200)
      .expect((res) => expect(res.body.data.titulo).toBe('Geoda hueca'));

    const editada = await request(servidor)
      .patch(`/api/muestras/${id}`)
      .send({ estado: 'Cataloged' })
      .expect(200);
    expect(editada.body.data.estado).toBe('Cataloged');
    expect(editada.body.data.titulo).toBe('Geoda hueca');

    await request(servidor).delete(`/api/muestras/${id}`).expect(200);
    await request(servidor).get(`/api/muestras/${id}`).expect(404);
  });

  it('filtra por query string', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/muestras?sector=ZONA_ABISAL')
      .expect(200);
    expect(
      res.body.data.every(
        (m: { sector: string }) => m.sector === 'ZONA_ABISAL',
      ),
    ).toBe(true);
  });

  it('rechaza datos inválidos con 400 y la lista de errores', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/muestras')
      .send({ ...nueva, estado: 'Perdida', sector: 'Marte', extra: 1 })
      .expect(400);
    expect(res.body.ok).toBe(false);
    expect(res.body.message).toEqual(
      expect.arrayContaining([
        expect.stringContaining('El estado debe ser'),
        expect.stringContaining('El sector debe ser'),
        'property extra should not exist',
      ]),
    );
  });

  it('rechaza fechas de recolección futuras', async () => {
    await request(app.getHttpServer())
      .post('/api/muestras')
      .send({ ...nueva, fechaRecoleccion: '2999-01-01T00:00:00Z' })
      .expect(400);
  });

  it('responde 400 con un id que no es UUID y 404 con uno que no existe', async () => {
    await request(app.getHttpServer()).get('/api/muestras/abc').expect(400);
    await request(app.getHttpServer())
      .get('/api/muestras/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed')
      .expect(404)
      .expect((res) => expect(res.body.ok).toBe(false));
  });
});
