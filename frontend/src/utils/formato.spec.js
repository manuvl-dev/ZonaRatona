import { formatearPrecio, formatearFecha, porcentajeDescuento, usarImagenRespaldo, IMAGEN_RESPALDO } from './formato';

describe('formato', () => {
  it('formatearPrecio antepone $ y usa separador de miles chileno', () => {
    expect(formatearPrecio(749990)).toMatch(/^\$749\.990$/);
  });
  it('formatearPrecio devuelve $0 con valores inválidos', () => {
    expect(formatearPrecio('abc')).toBe('$0');
  });
  it('formatearFecha devuelve texto vacío si no hay fecha o es inválida', () => {
    expect(formatearFecha('')).toBe('');
    expect(formatearFecha('no-es-fecha')).toBe('');
  });
  it('formatearFecha formatea día-mes-año', () => {
    expect(formatearFecha('2026-03-01')).toBe('01-03-2026');
  });
  it('porcentajeDescuento calcula el descuento redondeado', () => {
    expect(porcentajeDescuento(100000, 75000)).toBe(25);
  });
  it('porcentajeDescuento es 0 sin oferta real', () => {
    expect(porcentajeDescuento(100, null)).toBe(0);
    expect(porcentajeDescuento(100, 120)).toBe(0);
  });
  it('usarImagenRespaldo reemplaza una imagen rota una sola vez', () => {
    const img = document.createElement('img');
    usarImagenRespaldo({ currentTarget: img });
    expect(img.src).toBe(IMAGEN_RESPALDO);
  });
});
