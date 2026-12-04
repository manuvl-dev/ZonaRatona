package cl.zonaratona.api.security;

/** Usuario autenticado extraído del token JWT. */
public record AuthUser(Long id, String usuario, String rol) {
    public boolean esAdmin() {
        return "admin".equals(rol);
    }
}
