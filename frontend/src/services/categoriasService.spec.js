import categoriasService from './categoriasService';
import { simularFetch } from '../../test/utils';

describe('categoriasService', () => {
  const categorias = [{ id: 1, nombre: 'Consolas' }, { id: 2, nombre: 'Juegos' }];

  it('crear rechaza un nombre repetido sin importar mayúsculas', async () => {
    simularFetch([{ status: 200, cuerpo: categorias }]);
    const r = await categoriasService.crear({ nombre: 'consolas', limitePorProducto: 2 });
    expect(r.ok).toBeFalse();
    expect(r.errores.nombre).toContain('Ya existe');
  });

  it('crear con datos válidos hace POST', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: categorias }, { status: 201, cuerpo: { id: 3, nombre: 'Accesorios' } }]);
    const r = await categoriasService.crear({ nombre: 'Accesorios', limitePorProducto: 3 });
    expect(r.ok).toBeTrue();
    expect(llamadas[1].metodo).toBe('POST');
  });

  it('eliminar no permite borrar una categoría con productos asociados', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: [{ id: 10 }, { id: 11 }] }]);
    const r = await categoriasService.eliminar(1);
    expect(r.ok).toBeFalse();
    expect(r.error).toContain('2 producto(s)');
    expect(llamadas.every((l) => l.metodo === 'GET')).toBeTrue();
  });

  it('eliminar borra una categoría sin productos', async () => {
    const llamadas = simularFetch([{ status: 200, cuerpo: [] }, { status: 204, cuerpo: null }]);
    const r = await categoriasService.eliminar(2);
    expect(r.ok).toBeTrue();
    expect(llamadas[1].metodo).toBe('DELETE');
  });

  it('nombreDe devuelve el nombre o "Sin categoría"', () => {
    expect(categoriasService.nombreDe(2, categorias)).toBe('Juegos');
    expect(categoriasService.nombreDe(99, categorias)).toBe('Sin categoría');
  });
});
