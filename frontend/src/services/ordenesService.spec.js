import ordenesService, { COSTO_ENVIO } from './ordenesService';
import { API_URL } from './api';
import { simularFetch } from '../../test/utils';

describe('ordenesService', () => {
  it('procesarPago envía solo ids y cantidades (el precio lo calcula el servidor)', async () => {
    const llamadas = simularFetch([{ status: 201, cuerpo: { id: 9, estado: 'pagada' } }]);
    const orden = await ordenesService.procesarPago({
      detalle: [{ productoId: 1, cantidad: 2, precio: 100, producto: { nombre: 'X' } }],
      cliente: { nombre: 'Ana', apellidos: 'Soto', email: 'a@b.cl' },
      direccion: { calle: 'Calle 1' },
      entrega: 'domicilio',
      numeroTarjeta: '4242 4242 4242 4242',
    });
    expect(orden.estado).toBe('pagada');
    expect(llamadas[0].metodo).toBe('POST');
    expect(llamadas[0].url).toBe(`${API_URL}/ordenes`);
    expect(llamadas[0].cuerpo.items).toEqual([{ productoId: 1, cantidad: 2 }]);
    expect(llamadas[0].cuerpo.numeroTarjeta).toBe('4242424242424242');
    expect(llamadas[0].cuerpo.total).toBeUndefined();
  });

  it('delUsuario filtra por usuarioId', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: [] }]);
    await ordenesService.delUsuario(5);
    expect(llamadas[0].url).toBe(`${API_URL}/ordenes?usuarioId=5`);
  });

  it('actualizarEstado usa PATCH con el nuevo estado', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: { id: 1, estado: 'enviada' } }]);
    await ordenesService.actualizarEstado(1, 'enviada');
    expect(llamadas[0].metodo).toBe('PATCH');
    expect(llamadas[0].cuerpo).toEqual({ estado: 'enviada' });
  });

  it('resumen cuenta órdenes pagadas y suma las ventas (sin rechazadas)', () => {
    const r = ordenesService.resumen([
      { estado: 'pagada', total: 1000 }, { estado: 'enviada', total: 500 }, { estado: 'rechazada', total: 9999 },
    ]);
    expect(r).toEqual({ total: 3, pagadas: 2, ventas: 1500 });
  });

  it('el costo de envío es $3.990', () => {
    expect(COSTO_ENVIO).toBe(3990);
  });
});
