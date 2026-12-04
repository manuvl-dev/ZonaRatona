import PrecioProducto from './PrecioProducto';
import { renderizar } from '../../test/utils';

describe('PrecioProducto', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());

  it('muestra solo el precio cuando no hay oferta', () => {
    vista = renderizar(<PrecioProducto precio={50000} precioOferta={null} />);
    expect(vista.contenedor.textContent).toContain('50.000');
    expect(vista.contenedor.querySelector('del')).toBeNull();
  });

  it('muestra precio de oferta, precio tachado y porcentaje de descuento', () => {
    vista = renderizar(<PrecioProducto precio={100000} precioOferta={80000} />);
    expect(vista.contenedor.querySelector('del').textContent).toContain('100.000');
    expect(vista.contenedor.textContent).toContain('80.000');
    expect(vista.contenedor.textContent).toContain('-20%');
  });
});
