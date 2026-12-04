import { api, ApiError, KEY_SESION, API_URL } from './api';

describe('api (cliente REST con JWT)', () => {
  let llamadas;

  function simularFetch(respuestas) {
    llamadas = [];
    spyOn(window, 'fetch').and.callFake((url, opciones) => {
      llamadas.push({ url, opciones });
      const r = respuestas.shift();
      return Promise.resolve({ ok: r.status < 400, status: r.status, json: () => Promise.resolve(r.cuerpo) });
    });
  }

  beforeEach(() => sessionStorage.clear());
  afterAll(() => sessionStorage.clear());

  it('envía el access token como Bearer cuando hay sesión', async () => {
    sessionStorage.setItem(KEY_SESION, JSON.stringify({ usuario: 'admin', accessToken: 'abc' }));
    simularFetch([{ status: 200, cuerpo: [] }]);
    await api('/productos');
    expect(llamadas[0].url).toBe(`${API_URL}/productos`);
    expect(llamadas[0].opciones.headers.Authorization).toBe('Bearer abc');
  });

  it('no envía Authorization sin sesión', async () => {
    simularFetch([{ status: 200, cuerpo: [] }]);
    await api('/productos');
    expect(llamadas[0].opciones.headers.Authorization).toBeUndefined();
  });

  it('serializa el cuerpo JSON en POST', async () => {
    simularFetch([{ status: 201, cuerpo: { id: 1 } }]);
    const r = await api('/categorias', 'POST', { nombre: 'Nueva' });
    expect(llamadas[0].opciones.method).toBe('POST');
    expect(llamadas[0].opciones.body).toBe('{"nombre":"Nueva"}');
    expect(r.id).toBe(1);
  });

  it('devuelve null ante un 404', async () => {
    simularFetch([{ status: 404, cuerpo: {} }]);
    expect(await api('/productos/999')).toBeNull();
  });

  it('lanza ApiError con el mensaje y los errores por campo del backend', async () => {
    simularFetch([{ status: 409, cuerpo: { message: 'Hay datos duplicados.', errores: { email: 'El correo ya está registrado.' } } }]);
    try {
      await api('/usuarios', 'POST', {});
      fail('debía lanzar ApiError');
    } catch (e) {
      expect(e instanceof ApiError).toBeTrue();
      expect(e.estado).toBe(409);
      expect(e.errores.email).toContain('registrado');
    }
  });

  it('renueva el token con el refresh token ante un 401 y reintenta la petición', async () => {
    sessionStorage.setItem(KEY_SESION, JSON.stringify({ usuario: 'admin', accessToken: 'viejo', refreshToken: 'ref' }));
    simularFetch([
      { status: 401, cuerpo: {} },
      { status: 200, cuerpo: { accessToken: 'nuevo', refreshToken: 'ref2', refreshExpira: 123 } },
      { status: 200, cuerpo: [{ id: 1 }] },
    ]);
    const datos = await api('/ordenes');
    expect(datos).toEqual([{ id: 1 }]);
    expect(llamadas[1].url).toBe(`${API_URL}/auth/refresh`);
    expect(llamadas[2].opciones.headers.Authorization).toBe('Bearer nuevo');
    expect(JSON.parse(sessionStorage.getItem(KEY_SESION)).accessToken).toBe('nuevo');
  });

  it('cierra la sesión local si el refresh token ya no es válido', async () => {
    sessionStorage.setItem(KEY_SESION, JSON.stringify({ usuario: 'admin', accessToken: 'viejo', refreshToken: 'ref' }));
    simularFetch([{ status: 401, cuerpo: {} }, { status: 401, cuerpo: {} }, { status: 401, cuerpo: { message: 'Debes iniciar sesión.' } }]);
    await expectAsync(api('/ordenes')).toBeRejected();
    expect(sessionStorage.getItem(KEY_SESION)).toBeNull();
  });
});
