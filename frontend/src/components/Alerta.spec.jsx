import Alerta from './Alerta';
import { renderizar, click } from '../../test/utils';

describe('Alerta', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());

  it('no renderiza nada sin mensaje', () => {
    vista = renderizar(<Alerta mensaje="" />);
    expect(vista.contenedor.innerHTML).toBe('');
  });

  it('muestra el mensaje con role="alert"', () => {
    vista = renderizar(<Alerta mensaje="Algo salió mal" />);
    const alerta = vista.contenedor.querySelector('[role="alert"]');
    expect(alerta.textContent).toContain('Algo salió mal');
  });

  it('aplica el estilo del tipo indicado', () => {
    vista = renderizar(<Alerta mensaje="Listo" tipo="exito" />);
    expect(vista.contenedor.querySelector('[role="alert"]').className).toContain('green');
  });

  it('muestra el botón cerrar solo si recibe onCerrar y lo invoca', () => {
    let cerrado = false;
    vista = renderizar(<Alerta mensaje="Hola" onCerrar={() => { cerrado = true; }} />);
    click(vista.contenedor.querySelector('button[aria-label="Cerrar"]'));
    expect(cerrado).toBeTrue();
  });
});
