import CampoFormulario from './CampoFormulario';
import { renderizar, escribir } from '../../test/utils';

describe('CampoFormulario', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());

  it('asocia la etiqueta con el input mediante htmlFor/id', () => {
    vista = renderizar(<CampoFormulario etiqueta="Nombre" nombre="nombre" valor="" onChange={() => {}} />);
    const etiqueta = vista.contenedor.querySelector('label');
    const input = vista.contenedor.querySelector('input');
    expect(etiqueta.htmlFor).toBe('campo-nombre');
    expect(input.id).toBe('campo-nombre');
  });

  it('muestra el asterisco cuando el campo es requerido', () => {
    vista = renderizar(<CampoFormulario etiqueta="Correo" nombre="email" valor="" onChange={() => {}} requerido />);
    expect(vista.contenedor.querySelector('label').textContent).toContain('*');
  });

  it('muestra el mensaje de error y marca aria-invalid', () => {
    vista = renderizar(<CampoFormulario etiqueta="Correo" nombre="email" valor="" onChange={() => {}} error="Correo inválido" />);
    expect(vista.contenedor.textContent).toContain('Correo inválido');
    expect(vista.contenedor.querySelector('input').getAttribute('aria-invalid')).toBe('true');
  });

  it('muestra la ayuda solo cuando no hay error', () => {
    vista = renderizar(<CampoFormulario etiqueta="Clave" nombre="clave" valor="" onChange={() => {}} ayuda="Mínimo 6 caracteres" />);
    expect(vista.contenedor.textContent).toContain('Mínimo 6 caracteres');
  });

  it('llama a onChange cuando el usuario escribe', () => {
    const cambios = [];
    vista = renderizar(<CampoFormulario etiqueta="Nombre" nombre="nombre" valor="" onChange={(e) => cambios.push(e.target.value)} />);
    escribir(vista.contenedor.querySelector('input'), 'Ana');
    expect(cambios).toEqual(['Ana']);
  });

  it('renderiza un select o un textarea según la propiedad "como"', () => {
    vista = renderizar(
      <>
        <CampoFormulario como="select" etiqueta="Asunto" nombre="asunto" valor="" onChange={() => {}}><option value="a">A</option></CampoFormulario>
        <CampoFormulario como="textarea" etiqueta="Mensaje" nombre="mensaje" valor="" onChange={() => {}} />
      </>
    );
    expect(vista.contenedor.querySelector('select')).not.toBeNull();
    expect(vista.contenedor.querySelector('textarea')).not.toBeNull();
  });
});
