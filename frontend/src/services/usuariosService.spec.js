import usuariosService from './usuariosService';
import { API_URL } from './api';
import { simularFetch } from '../../test/utils';

describe('usuariosService', () => {
  const valido = { nombre: 'Ana', apellidos: 'Soto', usuario: 'ana_soto', email: ' ANA@correo.cl ', clave: 'Clave123', rol: 'user' };

  it('crear no llama al servidor si los datos son inválidos', async () => {
    const llamadas = simularFetch([{ status: 201, cuerpo: {} }]);
    const r = await usuariosService.crear({ ...valido, nombre: '' });
    expect(r.ok).toBeFalse();
    expect(r.errores.nombre).toBeDefined();
    expect(llamadas.length).toBe(0);
  });

  it('crear normaliza el correo y envía la dirección anidada', async () => {
    const llamadas = simularFetch([{ status: 201, cuerpo: { id: 7, usuario: 'ana_soto' } }]);
    const r = await usuariosService.crear({ ...valido, calle: 'Calle 1', region: 'RM', comuna: 'Santiago' });
    expect(r.ok).toBeTrue();
    expect(llamadas[0].cuerpo.email).toBe('ana@correo.cl');
    expect(llamadas[0].cuerpo.direccion.comuna).toBe('Santiago');
  });

  it('crear devuelve los errores por campo cuando el backend responde 409 (duplicado)', async () => {
    simularFetch([{ status: 409, cuerpo: { message: 'Hay datos duplicados.', errores: { email: 'El correo ya está registrado.' } } }]);
    const r = await usuariosService.crear(valido);
    expect(r.ok).toBeFalse();
    expect(r.errores.email).toContain('registrado');
  });

  it('actualizar no exige contraseña y usa PATCH', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: { id: 3 } }]);
    const { clave, ...sinClave } = valido;
    const r = await usuariosService.actualizar(3, sinClave);
    expect(r.ok).toBeTrue();
    expect(llamadas[0].metodo).toBe('PATCH');
    expect(llamadas[0].url).toBe(`${API_URL}/usuarios/3`);
    expect(llamadas[0].cuerpo.clave).toBeUndefined();
  });

  it('cambiarEstado envía solo el campo activo', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: { id: 3, activo: false } }]);
    await usuariosService.cambiarEstado(3, false);
    expect(llamadas[0].cuerpo).toEqual({ activo: false });
  });

  it('nuevosDelMes cuenta solo los registrados en el mes indicado', () => {
    const usuarios = [{ fechaRegistro: '2026-12-01' }, { fechaRegistro: '2026-11-30' }, { fechaRegistro: '2026-12-15' }];
    expect(usuariosService.nuevosDelMes(usuarios, new Date('2026-12-20T12:00:00Z'))).toBe(2);
  });
});
