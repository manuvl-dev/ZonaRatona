import {
  precioFinal, cantidadEnCarrito, maximoPermitido, puedeAgregar, agregarItem, cambiarCantidad,
  quitarItem, detalleCarrito, totalCarrito, totalUnidades, unirCarritos, LIMITE_POR_DEFECTO,
} from './carrito';

describe('carrito', () => {
  const consola = { id: 1, nombre: 'PS5', precio: 700000, precioOferta: 650000, stock: 5, activo: true };
  const juego = { id: 2, nombre: 'Juego', precio: 50000, precioOferta: null, stock: 10, activo: true };
  const categoria = { id: 1, limitePorProducto: 2 };

  describe('precioFinal', () => {
    it('usa la oferta cuando es menor al precio', () => expect(precioFinal(consola)).toBe(650000));
    it('usa el precio normal sin oferta', () => expect(precioFinal(juego)).toBe(50000));
    it('ignora una oferta mayor al precio', () => expect(precioFinal({ precio: 100, precioOferta: 150 })).toBe(100));
    it('devuelve 0 si no hay producto', () => expect(precioFinal(null)).toBe(0));
  });

  describe('maximoPermitido', () => {
    it('es el menor entre el stock y el límite de la categoría', () => {
      expect(maximoPermitido(consola, categoria)).toBe(2);
      expect(maximoPermitido({ ...consola, stock: 1 }, categoria)).toBe(1);
    });
    it('usa el límite por defecto sin categoría', () => {
      expect(maximoPermitido(juego, null)).toBe(LIMITE_POR_DEFECTO);
    });
    it('es 0 si el producto está inactivo o sin stock', () => {
      expect(maximoPermitido({ ...juego, activo: false }, categoria)).toBe(0);
      expect(maximoPermitido({ ...juego, stock: 0 }, categoria)).toBe(0);
    });
  });

  describe('agregarItem', () => {
    it('agrega un producto nuevo', () => {
      expect(agregarItem([], juego, categoria)).toEqual([{ productoId: 2, cantidad: 1 }]);
    });
    it('suma cantidad si ya existe', () => {
      const carrito = agregarItem([{ productoId: 2, cantidad: 1 }], juego, categoria);
      expect(cantidadEnCarrito(carrito, 2)).toBe(2);
    });
    it('no supera el máximo permitido', () => {
      const lleno = [{ productoId: 1, cantidad: 2 }];
      expect(puedeAgregar(lleno, consola, categoria)).toBeFalse();
      expect(agregarItem(lleno, consola, categoria)).toBe(lleno);
    });
  });

  describe('cambiarCantidad y quitarItem', () => {
    const carrito = [{ productoId: 1, cantidad: 1 }, { productoId: 2, cantidad: 3 }];
    it('actualiza la cantidad indicada', () => {
      expect(cambiarCantidad(carrito, 2, 5)[1].cantidad).toBe(5);
    });
    it('elimina el ítem si la cantidad llega a 0', () => {
      expect(cambiarCantidad(carrito, 1, 0).length).toBe(1);
    });
    it('quitarItem no modifica el arreglo original', () => {
      quitarItem(carrito, 1);
      expect(carrito.length).toBe(2);
    });
  });

  describe('totales', () => {
    const carrito = [{ productoId: 1, cantidad: 2 }, { productoId: 2, cantidad: 1 }, { productoId: 99, cantidad: 1 }];
    const detalle = detalleCarrito(carrito, [consola, juego]);
    it('omite productos que ya no existen', () => expect(detalle.length).toBe(2));
    it('calcula subtotales con el precio final', () => expect(detalle[0].subtotal).toBe(1300000));
    it('calcula el total del carrito', () => expect(totalCarrito(detalle)).toBe(1350000));
    it('cuenta las unidades', () => expect(totalUnidades(carrito)).toBe(4));
  });

  describe('unirCarritos', () => {
    it('combina el carrito guardado con el de visitante tomando la mayor cantidad', () => {
      const guardado = [{ productoId: 1, cantidad: 1 }];
      const visitante = [{ productoId: 1, cantidad: 2 }, { productoId: 2, cantidad: 1 }];
      const unido = unirCarritos(guardado, visitante);
      expect(unido).toEqual([{ productoId: 1, cantidad: 2 }, { productoId: 2, cantidad: 1 }]);
      expect(guardado[0].cantidad).toBe(1);
    });
  });
});
