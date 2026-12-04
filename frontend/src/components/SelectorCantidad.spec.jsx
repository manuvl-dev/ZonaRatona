import SelectorCantidad from './SelectorCantidad';
import { renderizar, click } from '../../test/utils';

describe('SelectorCantidad', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());
  const boton = (nombre) => vista.contenedor.querySelector(`button[aria-label="${nombre}"]`);

  it('muestra la cantidad actual', () => {
    vista = renderizar(<SelectorCantidad cantidad={3} onCambiar={() => {}} />);
    expect(vista.contenedor.textContent).toContain('3');
  });

  it('emite cantidad + 1 al presionar "+" y cantidad - 1 al presionar "−"', () => {
    const emitidas = [];
    vista = renderizar(<SelectorCantidad cantidad={2} maximo={5} onCambiar={(n) => emitidas.push(n)} />);
    click(boton('Aumentar'));
    click(boton('Disminuir'));
    expect(emitidas).toEqual([3, 1]);
  });

  it('deshabilita "−" en el mínimo y "+" en el máximo', () => {
    vista = renderizar(<SelectorCantidad cantidad={1} minimo={1} maximo={1} onCambiar={() => {}} />);
    expect(boton('Disminuir').disabled).toBeTrue();
    expect(boton('Aumentar').disabled).toBeTrue();
  });

  it('no emite nada si el botón está deshabilitado', () => {
    const emitidas = [];
    vista = renderizar(<SelectorCantidad cantidad={1} maximo={1} onCambiar={(n) => emitidas.push(n)} />);
    click(boton('Aumentar'));
    expect(emitidas.length).toBe(0);
  });
});
