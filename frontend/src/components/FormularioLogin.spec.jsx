import FormularioLogin from './FormularioLogin';
import { renderizar, escribir, enviarFormulario, click } from '../../test/utils';

describe('FormularioLogin', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());
  const usuario = () => vista.contenedor.querySelector('#login-usuario');
  const clave = () => vista.contenedor.querySelector('#login-clave');
  const formulario = () => vista.contenedor.querySelector('form');

  it('asocia etiquetas con los campos de usuario y contraseña', () => {
    vista = renderizar(<FormularioLogin onIngresar={async () => ({ ok: true })} />);
    expect(vista.contenedor.querySelector('label[for="login-usuario"]')).not.toBeNull();
    expect(vista.contenedor.querySelector('label[for="login-clave"]')).not.toBeNull();
  });

  it('no envía y muestra un error si faltan datos', async () => {
    let llamadas = 0;
    vista = renderizar(<FormularioLogin onIngresar={async () => { llamadas += 1; return { ok: true }; }} />);
    await enviarFormulario(formulario());
    expect(llamadas).toBe(0);
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toContain('usuario y tu contraseña');
  });

  it('envía usuario (sin espacios) y contraseña a onIngresar', async () => {
    const recibido = [];
    vista = renderizar(<FormularioLogin onIngresar={async (u, c) => { recibido.push([u, c]); return { ok: true }; }} />);
    escribir(usuario(), '  admin ');
    escribir(clave(), 'Admin123');
    await enviarFormulario(formulario());
    expect(recibido).toEqual([['admin', 'Admin123']]);
  });

  it('muestra el error del servidor y limpia la contraseña', async () => {
    vista = renderizar(<FormularioLogin onIngresar={async () => ({ ok: false, error: 'Usuario o contraseña incorrectos.' })} />);
    escribir(usuario(), 'admin');
    escribir(clave(), 'mala');
    await enviarFormulario(formulario());
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toContain('incorrectos');
    expect(clave().value).toBe('');
  });

  it('el botón Ver/Ocultar alterna el tipo del campo contraseña', () => {
    vista = renderizar(<FormularioLogin onIngresar={async () => ({ ok: true })} />);
    expect(clave().type).toBe('password');
    click(vista.contenedor.querySelector('button[type="button"]'));
    expect(clave().type).toBe('text');
  });
});
