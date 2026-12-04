import { api } from './api';

export const COSTO_ENVIO = 3990;

const ordenesService = {
  listar: () => api('/ordenes'),

  obtener: (id) => api(`/ordenes/${id}`),

  delUsuario: (usuarioId) => api(`/ordenes?usuarioId=${usuarioId}`),

  actualizarEstado: (id, estado) => api(`/ordenes/${id}`, 'PATCH', { estado }),

  // El backend valida stock y pago, calcula totales, descuenta el inventario y devuelve la orden
  // (estado "pagada" o "rechazada").
  procesarPago({ detalle, cliente, direccion, entrega, numeroTarjeta }) {
    return api('/ordenes', 'POST', {
      cliente,
      direccion,
      entrega,
      numeroTarjeta: String(numeroTarjeta || '').replace(/\s/g, ''),
      items: detalle.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
    });
  },

  resumen(ordenes) {
    const pagadas = ordenes.filter((o) => o.estado !== 'rechazada');
    return {
      total: ordenes.length,
      pagadas: pagadas.length,
      ventas: pagadas.reduce((s, o) => s + o.total, 0),
    };
  },
};

export default ordenesService;
