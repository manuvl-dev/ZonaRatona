import authService from './authService';
import { KEY_SESION, API_URL } from './api';
import { simularFetch } from '../../test/utils';

describe('authService', () => {
  const respuestaLogin = {
    accessToken: 'tok-acc', refreshToken: 'tok-ref', refreshExpira: Date.now() + 3600000,
    usuario: { id: 1, usuario: 'admin', rol: 'admin', nombre: 'Fabian' },
  };

  beforeEach(() => sessionStorage.clear());
  afterAll(() => sessionStorage.clear());

  it('login correcto guarda la sesión con los tokens y el usuario', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: respuestaLogin }]);
    const r = await authService.login('admin', 'Admin123');
    expect(r.ok).toBeTrue();
    expect(llamadas[0].url).toBe(`${API_URL}/auth/login`);
    expect(llamadas[0].cuerpo).toEqual({ identificador: 'admin', clave: 'Admin123' });
    const sesion = authService.sesionActual();
    expect(sesion.usuario).toBe('admin');
    expect(sesion.accessToken).toBe('tok-acc');
    expect(sesion.rol).toBe('admin');
  });

  it('login con credenciales inválidas devuelve un mensaje y no crea sesión', async () => {
    simularFetch([{ status: 401, cuerpo: { message: 'Usuario o contraseña incorrectos.' } }]);
    const r = await authService.login('admin', 'mala');
    expect(r.ok).toBeFalse();
    expect(r.error).toBe('Usuario o contraseña incorrectos.');
    expect(authService.sesionActual()).toBeNull();
  });

  it('avisa cuántos intentos quedan y bloquea tras 5 fallos sin llamar al servidor', async () => {
    const llamadas = simularFetch([{ status: 401, cuerpo: { message: 'x' } }]);
    const mensajes = [];
    for (let i = 0; i < 5; i += 1) mensajes.push((await authService.login('admin', 'mala')).error);
    expect(mensajes[2]).toContain('Te quedan 2');
    expect(mensajes[4]).toContain('Demasiados intentos fallidos');
    const antes = llamadas.length;
    const bloqueado = await authService.login('admin', 'Admin123');
    expect(bloqueado.error).toContain('Demasiados intentos fallidos');
    expect(llamadas.length).toBe(antes);
  });

  it('muestra el mensaje del servidor cuando la cuenta está desactivada (403)', async () => {
    simularFetch([{ status: 403, cuerpo: { message: 'Tu cuenta está desactivada.' } }]);
    const r = await authService.login('lvial', 'User123');
    expect(r.error).toBe('Tu cuenta está desactivada.');
  });

  it('logout elimina la sesión', async () => {
    simularFetch([{ status: 200, cuerpo: respuestaLogin }]);
    await authService.login('admin', 'Admin123');
    authService.logout();
    expect(authService.sesionActual()).toBeNull();
  });

  it('sesionActual descarta una sesión vencida o sin token', () => {
    sessionStorage.setItem(KEY_SESION, JSON.stringify({ usuario: 'admin', accessToken: 't', expire: Date.now() - 1000 }));
    expect(authService.sesionActual()).toBeNull();
    sessionStorage.setItem(KEY_SESION, JSON.stringify({ usuario: 'admin' }));
    expect(authService.sesionActual()).toBeNull();
  });

  it('sesionActual sobrevive a una "recarga" (lee de sessionStorage)', async () => {
    simularFetch([{ status: 200, cuerpo: respuestaLogin }]);
    await authService.login('admin', 'Admin123');
    expect(authService.sesionActual().usuario).toBe('admin');
  });

  it('refrescarSesion combina los datos nuevos conservando los tokens', async () => {
    simularFetch([{ status: 200, cuerpo: respuestaLogin }]);
    await authService.login('admin', 'Admin123');
    const s = authService.refrescarSesion({ nombre: 'Nuevo' });
    expect(s.nombre).toBe('Nuevo');
    expect(s.accessToken).toBe('tok-acc');
  });
});
