import {
  esEmailValido, esVacio, validarClave, hayErrores, validarLogin, validarRegistro,
  validarContacto, validarProducto, validarCategoria, validarUsuario,
} from './validaciones';

describe('validaciones', () => {
  describe('esEmailValido', () => {
    it('acepta correos con formato correcto', () => {
      expect(esEmailValido('fabian@correo.cl')).toBeTrue();
    });
    it('rechaza correos sin arroba o sin dominio', () => {
      expect(esEmailValido('fabian.correo.cl')).toBeFalse();
      expect(esEmailValido('fabian@')).toBeFalse();
      expect(esEmailValido('')).toBeFalse();
      expect(esEmailValido(undefined)).toBeFalse();
    });
  });

  describe('esVacio', () => {
    it('considera vacíos null, undefined y textos en blanco', () => {
      expect(esVacio(null)).toBeTrue();
      expect(esVacio(undefined)).toBeTrue();
      expect(esVacio('   ')).toBeTrue();
    });
    it('no considera vacío un texto o el número cero', () => {
      expect(esVacio('hola')).toBeFalse();
      expect(esVacio(0)).toBeFalse();
    });
  });

  describe('validarClave', () => {
    it('acepta una clave con mayúscula, número y 6+ caracteres', () => {
      expect(validarClave('Admin123')).toBe('');
    });
    it('exige cada requisito con un mensaje específico', () => {
      expect(validarClave('')).toContain('obligatoria');
      expect(validarClave('Ab1')).toContain('6 caracteres');
      expect(validarClave('admin123')).toContain('mayúscula');
      expect(validarClave('Administrador')).toContain('número');
    });
  });

  describe('hayErrores', () => {
    it('detecta si el objeto de errores tiene claves', () => {
      expect(hayErrores({})).toBeFalse();
      expect(hayErrores({ nombre: 'x' })).toBeTrue();
    });
  });

  describe('validarLogin', () => {
    it('pide usuario y contraseña', () => {
      const errores = validarLogin({ usuario: '', clave: '' });
      expect(errores.usuario).toBeDefined();
      expect(errores.clave).toBeDefined();
    });
    it('no devuelve errores con datos completos', () => {
      expect(hayErrores(validarLogin({ usuario: 'admin', clave: 'x' }))).toBeFalse();
    });
  });

  describe('validarRegistro', () => {
    const valido = {
      nombre: 'Ana', apellidos: 'Pérez', usuario: 'ana_p', email: 'ana@correo.cl',
      clave: 'Clave123', confirmarClave: 'Clave123', telefono: '+56912345678', terminos: true,
    };
    it('acepta un registro completo', () => {
      expect(hayErrores(validarRegistro(valido))).toBeFalse();
    });
    it('detecta contraseñas que no coinciden', () => {
      expect(validarRegistro({ ...valido, confirmarClave: 'Otra123' }).confirmarClave).toContain('no coinciden');
    });
    it('valida el formato del usuario y del teléfono', () => {
      expect(validarRegistro({ ...valido, usuario: 'a b' }).usuario).toBeDefined();
      expect(validarRegistro({ ...valido, telefono: '123' }).telefono).toBeDefined();
    });
    it('exige aceptar los términos', () => {
      expect(validarRegistro({ ...valido, terminos: false }).terminos).toBeDefined();
    });
  });

  describe('validarContacto', () => {
    it('exige un mensaje de al menos 10 caracteres', () => {
      const errores = validarContacto({ nombre: 'Ana', email: 'ana@correo.cl', asunto: 'Consulta', mensaje: 'corto' });
      expect(errores.mensaje).toContain('10 caracteres');
    });
    it('acepta un contacto válido', () => {
      const datos = { nombre: 'Ana', email: 'ana@correo.cl', asunto: 'Consulta', mensaje: 'Hola, quisiera saber el stock.' };
      expect(hayErrores(validarContacto(datos))).toBeFalse();
    });
  });

  describe('validarProducto y validarCategoria', () => {
    it('pide los campos obligatorios del producto', () => {
      const errores = validarProducto({});
      expect(errores.codigo).toBeDefined();
      expect(errores.nombre).toBeDefined();
      expect(errores.categoriaId).toBeDefined();
    });
    it('pide el nombre de la categoría', () => {
      expect(validarCategoria({}).nombre).toBeDefined();
    });
  });

  describe('validarUsuario', () => {
    const base = { nombre: 'Ana', apellidos: 'Pérez', usuario: 'ana', email: 'ana@correo.cl', rol: 'user' };
    it('no exige clave al editar si va vacía', () => {
      expect(hayErrores(validarUsuario(base, { claveObligatoria: false }))).toBeFalse();
    });
    it('exige clave al crear', () => {
      expect(validarUsuario(base, { claveObligatoria: true }).clave).toBeDefined();
    });
    it('rechaza roles desconocidos', () => {
      expect(validarUsuario({ ...base, rol: 'root' }, { claveObligatoria: false }).rol).toBeDefined();
    });
  });
});
