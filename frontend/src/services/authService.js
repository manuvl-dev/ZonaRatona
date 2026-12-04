import usuariosService from './usuariosService';
import { api, ApiError, KEY_SESION, leerSesion, guardarSesion } from './api';

const KEY_INTENTOS = 'zr_intentos';
const MAX_INTENTOS = 5;
const BLOQUEO_MS = 60000;

function leerIntentos() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_INTENTOS)) || { n: 0, hasta: 0 };
  } catch (e) {
    return { n: 0, hasta: 0 };
  }
}

function bloqueoRestante() {
  const { hasta } = leerIntentos();
  return hasta > Date.now() ? Math.ceil((hasta - Date.now()) / 1000) : 0;
}

function registrarFallo() {
  const d = leerIntentos();
  d.n += 1;
  const restantes = Math.max(MAX_INTENTOS - d.n, 0);
  let bloqueado = false;
  if (d.n >= MAX_INTENTOS) {
    d.hasta = Date.now() + BLOQUEO_MS;
    d.n = 0;
    bloqueado = true;
  }
  sessionStorage.setItem(KEY_INTENTOS, JSON.stringify(d));
  return { bloqueado, restantes };
}

const authService = {
  async login(identificador, clave) {
    const espera = bloqueoRestante();
    if (espera > 0) return { ok: false, error: `Demasiados intentos fallidos. Espera ${espera} segundos.` };

    let respuesta;
    try {
      respuesta = await api('/auth/login', 'POST', { identificador, clave });
    } catch (e) {
      if (!(e instanceof ApiError)) return { ok: false, error: e.message };
      if (e.estado === 403) return { ok: false, error: e.message };
      const { bloqueado, restantes } = registrarFallo();
      if (bloqueado) return { ok: false, error: `Demasiados intentos fallidos. Espera ${BLOQUEO_MS / 1000} segundos.` };
      if (restantes <= 2) return { ok: false, error: `Usuario o contraseña incorrectos. Te quedan ${restantes} intento(s).` };
      return { ok: false, error: 'Usuario o contraseña incorrectos.' };
    }

    sessionStorage.removeItem(KEY_INTENTOS);
    const sesion = {
      ...respuesta.usuario,
      accessToken: respuesta.accessToken,
      refreshToken: respuesta.refreshToken,
      expire: respuesta.refreshExpira,
    };
    guardarSesion(sesion);
    return { ok: true, sesion };
  },

  logout() {
    sessionStorage.removeItem(KEY_SESION);
  },

  sesionActual() {
    try {
      const sesion = leerSesion();
      if (!sesion || !sesion.usuario || !sesion.accessToken) return null;
      if (sesion.expire && Date.now() > sesion.expire) {
        sessionStorage.removeItem(KEY_SESION);
        return null;
      }
      return sesion;
    } catch (e) {
      return null;
    }
  },

  refrescarSesion(usuario) {
    const sesion = { ...this.sesionActual(), ...usuario };
    guardarSesion(sesion);
    return sesion;
  },

  registrar: (datos) => usuariosService.crear({ ...datos, rol: 'user', activo: true }),
};

export default authService;
