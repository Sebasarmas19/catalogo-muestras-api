import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { EstadoMuestra } from './enums/estado-muestra.enum.js';
import { PropiedadMuestra } from './enums/propiedad-muestra.enum.js';
import { SectorExploracion } from './enums/sector-exploracion.enum.js';
import { MuestrasRepository } from './muestras.repository.js';
import { MuestrasService } from './muestras.service.js';

describe('MuestrasService', () => {
  let servicio: MuestrasService;

  const datosBase = {
    titulo: 'Esporas flotantes',
    descripcion: 'Partículas orgánicas suspendidas en gas volátil',
    propiedades: [PropiedadMuestra.Organic, PropiedadMuestra.Volatile],
    fechaRecoleccion: new Date('2026-12-05T10:00:00Z'),
    sector: SectorExploracion.ZONA_ABISAL,
  };

  beforeEach(async () => {
    const modulo = await Test.createTestingModule({
      providers: [MuestrasRepository, MuestrasService],
    }).compile();
    servicio = modulo.get(MuestrasService);
  });

  it('crea una muestra en cuarentena cuando no se indica estado', () => {
    const muestra = servicio.crear(datosBase);
    expect(muestra.id).toBeTypeOf('string');
    expect(muestra.estado).toBe(EstadoMuestra.Quarantined);
    expect(servicio.obtener(muestra.id).titulo).toBe('Esporas flotantes');
  });

  it('quita propiedades repetidas al crear', () => {
    const muestra = servicio.crear({
      ...datosBase,
      propiedades: [PropiedadMuestra.Organic, PropiedadMuestra.Organic],
    });
    expect(muestra.propiedades).toEqual([PropiedadMuestra.Organic]);
  });

  it('filtra por estado, sector, propiedad y texto', () => {
    servicio.crear(datosBase);
    servicio.crear({
      ...datosBase,
      titulo: 'Cristal de cuarzo',
      estado: EstadoMuestra.Cataloged,
      propiedades: [PropiedadMuestra.Crystalline],
      sector: SectorExploracion.CRATER_NORTE,
    });

    expect(
      servicio.listar({ sector: SectorExploracion.CRATER_NORTE }),
    ).toHaveLength(1);
    expect(
      servicio.listar({ propiedad: PropiedadMuestra.Organic }),
    ).toHaveLength(1);
    expect(servicio.listar({ estado: EstadoMuestra.Cataloged })[0].titulo).toBe(
      'Cristal de cuarzo',
    );
    expect(servicio.listar({ texto: 'ESPORAS' })).toHaveLength(1);
    expect(servicio.listar()).toHaveLength(2);
  });

  it('actualiza solo los campos enviados e ignora los nulos', () => {
    const muestra = servicio.crear(datosBase);
    const actualizada = servicio.actualizar(muestra.id, {
      estado: EstadoMuestra.Scanning,
      titulo: undefined,
      sector: null as never,
    });
    expect(actualizada.estado).toBe(EstadoMuestra.Scanning);
    expect(actualizada.titulo).toBe(muestra.titulo);
    expect(actualizada.sector).toBe(muestra.sector);
    expect(actualizada.propiedades).toEqual(muestra.propiedades);
    expect(actualizada.creadoEn).toEqual(muestra.creadoEn);
  });

  it('elimina una muestra y luego ya no la encuentra', () => {
    const muestra = servicio.crear(datosBase);
    expect(servicio.eliminar(muestra.id).id).toBe(muestra.id);
    expect(() => servicio.obtener(muestra.id)).toThrow(NotFoundException);
  });

  it('lanza NotFoundException al editar o eliminar un id inexistente', () => {
    expect(() => servicio.actualizar('no-existe', { titulo: 'x' })).toThrow(
      NotFoundException,
    );
    expect(() => servicio.eliminar('no-existe')).toThrow(NotFoundException);
  });

  it('no deja modificar los datos guardados desde fuera', () => {
    const muestra = servicio.crear(datosBase);
    muestra.titulo = 'cambiado por fuera';
    expect(servicio.obtener(muestra.id).titulo).toBe('Esporas flotantes');
  });
});
