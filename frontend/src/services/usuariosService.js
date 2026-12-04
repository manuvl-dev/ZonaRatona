import { api, ApiError } from './api';
import { validarUsuario, hayErrores } from '../utils/validaciones';

function normalizar(datos) {
  const usuario = {
    usuario: String(datos.usuario).trim(),
    nombre: String(datos.nombre).trim(),
    apellidos: String(datos.apellidos).trim(),
    email: String(datos.email).trim().toLowerCase(),
    telefono: String(datos.telefono || '').trim(),
    rol: datos.rol || 'user',
    activo: datos.activo !== undefined ? Boolean(datos.activo) : true,
    direccion: {
      calle: datos.calle || '',
      departamento: datos.departamento || '',
      region: datos.region || '',
      comuna: datos.comuna || '',
      indicaciones: datos.indicaciones || '',
    },
  };
  if (datos.clave) usuario.clave = datos.clave;
  return usuario;
}

// El backend valida unicidad (usuario / correo) y responde 409 con { errores: { campo: mensaje } }.
async function enviar(ruta, metodo, datos) {
  try {
    return { ok: true, usuario: await api(ruta, metodo, datos) };
  } catch (e) {
    if (e instanceof ApiError && Object.keys(e.errores).length > 0) return { ok: false, errores: e.errores };
    throw e;
  }
}

export function sinClave(usuario) {
  if (!usuario) return null;
  const { clave, ...resto } = usuario;
  return resto;
}

const usuariosService = {
  listar: async () => (await api('/usuarios')).map(sinClave),

  obtener: async (id) => sinClave(await api(`/usuarios/${id}`)),

  async crear(datos) {
    const errores = validarUsuario(datos, { claveObligatoria: true });
    if (hayErrores(errores)) return { ok: false, errores };
    return enviar('/usuarios', 'POST', normalizar(datos));
  },

  async actualizar(id, datos) {
    const errores = validarUsuario(datos, { claveObligatoria: false });
    if (hayErrores(errores)) return { ok: false, errores };
    return enviar(`/usuarios/${id}`, 'PATCH', normalizar(datos));
  },

  cambiarEstado: async (id, activo) => sinClave(await api(`/usuarios/${id}`, 'PATCH', { activo })),

  nuevosDelMes(usuarios, hoy = new Date()) {
    const prefijo = hoy.toISOString().slice(0, 7);
    return usuarios.filter((u) => (u.fechaRegistro || '').startsWith(prefijo)).length;
  },
};

export default usuariosService;
