import productosService from './productosService';

describe('productosService (lógica de catálogo)', () => {
  const productos = [
    { id: 1, codigo: 'PS-001', nombre: 'PlayStation 5', categoriaId: 1, precio: 700000, precioOferta: 650000, stock: 3, stockCritico: 2, activo: true },
    { id: 2, codigo: 'XB-001', nombre: 'Xbox Series X', categoriaId: 1, precio: 600000, precioOferta: null, stock: 1, stockCritico: 2, activo: true },
    { id: 3, codigo: 'JG-001', nombre: 'God of War', categoriaId: 2, precio: 50000, precioOferta: null, stock: 0, stockCritico: 1, activo: true },
    { id: 4, codigo: 'JG-002', nombre: 'Juego oculto', categoriaId: 2, precio: 30000, precioOferta: null, stock: 5, stockCritico: 1, activo: false },
  ];

  it('disponibles excluye productos inactivos', () => {
    expect(productosService.disponibles(productos).map((p) => p.id)).toEqual([1, 2, 3]);
  });
  it('enOferta devuelve solo productos activos con oferta real', () => {
    expect(productosService.enOferta(productos).map((p) => p.id)).toEqual([1]);
  });
  it('criticos devuelve productos con stock bajo o igual al stock crítico', () => {
    expect(productosService.criticos(productos).map((p) => p.id)).toEqual([2, 3]);
  });
  it('porCategoria filtra por categoría y activos', () => {
    expect(productosService.porCategoria(2, productos).map((p) => p.id)).toEqual([3]);
  });
  it('relacionados excluye el propio producto', () => {
    expect(productosService.relacionados(productos[0], productos).map((p) => p.id)).toEqual([2]);
  });
  it('filtrar busca por texto en código y nombre', () => {
    expect(productosService.filtrar(productos, { texto: 'xbox' }).map((p) => p.id)).toEqual([2]);
    expect(productosService.filtrar(productos, { texto: 'jg-001' }).map((p) => p.id)).toEqual([3]);
  });
  it('filtrar respeta precio máximo usando el precio final', () => {
    expect(productosService.filtrar(productos, { precioMax: 650000 }).map((p) => p.id)).toEqual([1, 2, 3, 4]);
    expect(productosService.filtrar(productos, { precioMax: 100000 }).map((p) => p.id)).toEqual([3, 4]);
  });
  it('filtrar con soloStock oculta productos agotados', () => {
    expect(productosService.filtrar(productos, { soloStock: true }).map((p) => p.id)).toEqual([1, 2, 4]);
  });
  it('filtrar ordena por precio ascendente y descendente', () => {
    expect(productosService.filtrar(productos, { orden: 'precio-asc' })[0].id).toBe(4);
    expect(productosService.filtrar(productos, { orden: 'precio-desc' })[0].id).toBe(1);
  });
});
