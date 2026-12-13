import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { lastValueFrom, of } from 'rxjs';
import { AuditoriaInterceptor } from './auditoria.interceptor.js';

describe('AuditoriaInterceptor', () => {
  const contexto = (tipo: string) =>
    ({
      getType: () => tipo,
      getHandler: () => () => undefined,
    }) as unknown as ExecutionContext;
  const responder = (valor: unknown): CallHandler => ({
    handle: () => of(valor),
  });

  let reflector: Reflector;
  let interceptor: AuditoriaInterceptor;
  let log: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    reflector = new Reflector();
    interceptor = new AuditoriaInterceptor(reflector);
    log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registra la acción con el id de la respuesta directa (GraphQL)', async () => {
    vi.spyOn(reflector, 'get').mockReturnValue('CREAR_MUESTRA');
    await lastValueFrom(
      interceptor.intercept(contexto('graphql'), responder({ id: 'abc' })),
    );
    expect(log).toHaveBeenCalledWith('CREAR_MUESTRA id=abc vía graphql');
  });

  it('registra el id aunque la respuesta REST venga envuelta en { ok, data }', async () => {
    vi.spyOn(reflector, 'get').mockReturnValue('ELIMINAR_MUESTRA');
    await lastValueFrom(
      interceptor.intercept(
        contexto('http'),
        responder({ ok: true, data: { id: 'xyz' } }),
      ),
    );
    expect(log).toHaveBeenCalledWith('ELIMINAR_MUESTRA id=xyz vía rest');
  });

  it('no registra nada si el método no tiene @Auditar', async () => {
    vi.spyOn(reflector, 'get').mockReturnValue(undefined);
    const resultado = await lastValueFrom(
      interceptor.intercept(contexto('http'), responder({ id: '1' })),
    );
    expect(resultado).toEqual({ id: '1' });
    expect(log).not.toHaveBeenCalled();
  });
});
