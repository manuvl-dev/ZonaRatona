import FormularioRegistro from './FormularioRegistro';
import { renderizar, escribir, click, enviarFormulario } from '../../test/utils';

describe('FormularioRegistro', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());
  const campo = (nombre) => vista.contenedor.querySelector(`[name="${nombre}"]`);
  const formulario = () => vista.contenedor.querySelector('form');

  function llenarValido() {
    escribir(campo('nombre'), 'Ana');
    escribir(campo('apellidos'), 'Soto');
    escribir(campo('usuario'), 'ana_soto');
    escribir(campo('email'), 'ana@correo.cl');
    escribir(campo('clave'), 'Clave123');
    escribir(campo('confirmarClave'), 'Clave123');
    click(campo('terminos'));
  }

  it('no envía y muestra errores por campo si el formulario está vacío', async () => {
    let llamadas = 0;
    vista = renderizar(<FormularioRegistro onRegistrar={async () => { llamadas += 1; }} />);
    await enviarFormulario(formulario());
    expect(llamadas).toBe(0);
    expect(vista.contenedor.textContent).toContain('El nombre es obligatorio.');
    expect(vista.contenedor.textContent).toContain('Debes aceptar los términos y condiciones.');
  });

  it('muestra error cuando las contraseñas no coinciden', async () => {
    vista = renderizar(<FormularioRegistro onRegistrar={async () => {}} />);
    llenarValido();
    escribir(campo('confirmarClave'), 'Distinta1');
    await enviarFormulario(formulario());
    expect(vista.contenedor.textContent).toContain('Las contraseñas no coinciden.');
  });

  it('envía los datos a onRegistrar cuando todo es válido', async () => {
    const recibidos = [];
    vista = renderizar(<FormularioRegistro onRegistrar={async (v) => { recibidos.push(v); return { ok: true }; }} />);
    llenarValido();
    await enviarFormulario(formulario());
    expect(recibidos.length).toBe(1);
    expect(recibidos[0].usuario).toBe('ana_soto');
    expect(recibidos[0].terminos).toBeTrue();
  });

  it('muestra los errores que devuelve el servidor junto al campo (usuario duplicado)', async () => {
    vista = renderizar(<FormularioRegistro onRegistrar={async () => ({ ok: false, errores: { usuario: 'El usuario ya existe.' } })} />);
    llenarValido();
    await enviarFormulario(formulario());
    expect(vista.contenedor.textContent).toContain('El usuario ya existe.');
  });

  it('indica la fortaleza de la contraseña mientras se escribe', () => {
    vista = renderizar(<FormularioRegistro onRegistrar={async () => {}} />);
    expect(vista.contenedor.textContent).not.toContain('Seguridad:');
    escribir(campo('clave'), 'abc');
    expect(vista.contenedor.textContent).toContain('Muy débil');
    escribir(campo('clave'), 'Clave1234!');
    expect(vista.contenedor.textContent).toContain('Fuerte');
  });

  it('limpia el error de un campo al corregirlo', async () => {
    vista = renderizar(<FormularioRegistro onRegistrar={async () => {}} />);
    await enviarFormulario(formulario());
    expect(vista.contenedor.textContent).toContain('El nombre es obligatorio.');
    escribir(campo('nombre'), 'Ana');
    expect(vista.contenedor.textContent).not.toContain('El nombre es obligatorio.');
  });
});
