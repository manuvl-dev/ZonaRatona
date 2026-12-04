import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RutaProtegida from './RutaProtegida';
import { renderizar } from '../../test/utils';

describe('RutaProtegida (restricción de acceso por rol)', () => {
  let vista;
  afterEach(() => vista && vista.desmontar());

  function montar(usuario, soloAdmin, ruta = '/admin') {
    vista = renderizar(
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/login" element={<p>PANTALLA LOGIN</p>} />
          <Route path="/" element={<p>PANTALLA INICIO</p>} />
          <Route path="/admin" element={<RutaProtegida usuario={usuario} soloAdmin={soloAdmin}><p>PANEL ADMIN</p></RutaProtegida>} />
        </Routes>
      </MemoryRouter>
    );
  }

  it('redirige al login si no hay sesión', () => {
    montar(null, true);
    expect(vista.contenedor.textContent).toBe('PANTALLA LOGIN');
  });

  it('redirige al inicio si el usuario no es administrador', () => {
    montar({ usuario: 'lvial', rol: 'user' }, true);
    expect(vista.contenedor.textContent).toBe('PANTALLA INICIO');
  });

  it('muestra el contenido al administrador', () => {
    montar({ usuario: 'admin', rol: 'admin' }, true);
    expect(vista.contenedor.textContent).toBe('PANEL ADMIN');
  });

  it('permite a cualquier usuario con sesión cuando no es solo para administradores', () => {
    montar({ usuario: 'lvial', rol: 'user' }, false);
    expect(vista.contenedor.textContent).toBe('PANEL ADMIN');
  });
});
