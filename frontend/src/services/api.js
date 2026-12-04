// En producción el frontend y la API comparten origen (nginx redirige /api al backend).
// En desarrollo, vite redirige /api a http://localhost:8080. Se puede cambiar con VITE_API_URL.
export const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const KEY_SESION = 'zr_sesion';

export class ApiError extends Error {
  constructor(estado, mensaje, errores = {}) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

export function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_SESION));
  } catch (e) {
    return null;
  }
}

export function guardarSesion(sesion) {
  sessionStorage.setItem(KEY_SESION, JSON.stringify(sesion));
}

async function peticion(ruta, metodo, datos, token) {
  const headers = {};
  if (datos) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(API_URL + ruta, { method: metodo, headers, body: datos ? JSON.stringify(datos) : undefined });
  } catch (e) {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.');
  }
}

// Renueva el access token usando el refresh token (una sola vez por petición fallida).
async function renovarToken() {
  const sesion = leerSesion();
  if (!sesion || !sesion.refreshToken) return null;
  const respuesta = await peticion('/auth/refresh', 'POST', { refreshToken: sesion.refreshToken });
  if (!respuesta.ok) return null;
  const nueva = await respuesta.json();
  guardarSesion({ ...sesion, accessToken: nueva.accessToken, refreshToken: nueva.refreshToken, expire: nueva.refreshExpira });
  return nueva.accessToken;
}

export async function api(ruta, metodo = 'GET', datos) {
  const sesion = leerSesion();
  let respuesta = await peticion(ruta, metodo, datos, sesion && sesion.accessToken);

  if (respuesta.status === 401 && sesion && sesion.refreshToken && ruta !== '/auth/login') {
    const token = await renovarToken();
    if (token) respuesta = await peticion(ruta, metodo, datos, token);
    else sessionStorage.removeItem(KEY_SESION);
  }

  if (respuesta.status === 404) return null;
  if (!respuesta.ok) {
    let cuerpo = {};
    try {
      cuerpo = await respuesta.json();
    } catch (e) {
      /* respuesta sin cuerpo */
    }
    throw new ApiError(respuesta.status, cuerpo.message || `Error ${respuesta.status} al consultar ${ruta}`, cuerpo.errores || {});
  }
  if (respuesta.status === 204) return null;
  return respuesta.json();
}
