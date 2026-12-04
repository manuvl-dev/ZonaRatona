package cl.zonaratona.api;

import cl.zonaratona.api.model.Usuario;
import cl.zonaratona.api.security.JwtService;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String SECRETO = "secreto-de-prueba-con-al-menos-32-caracteres-ok";

    private Usuario usuario() {
        Usuario u = new Usuario();
        u.setId(7L);
        u.setUsuario("admin");
        u.setRol("admin");
        return u;
    }

    @Test
    void generaYVerificaUnAccessToken() {
        JwtService jwt = new JwtService(SECRETO, 15, 480);
        var claims = jwt.verificar(jwt.generarAccess(usuario()), JwtService.ACCESS);
        assertEquals("7", claims.getSubject());
        assertEquals("admin", claims.get("rol", String.class));
    }

    @Test
    void unRefreshTokenNoSirveComoAccessToken() {
        JwtService jwt = new JwtService(SECRETO, 15, 480);
        String refresh = jwt.generarRefresh(usuario());
        assertThrows(JwtException.class, () -> jwt.verificar(refresh, JwtService.ACCESS));
        assertDoesNotThrow(() -> jwt.verificar(refresh, JwtService.REFRESH));
    }

    @Test
    void rechazaTokensFirmadosConOtraClave() {
        JwtService emisor = new JwtService("otra-clave-distinta-de-al-menos-32-caracteres!!", 15, 480);
        JwtService verificador = new JwtService(SECRETO, 15, 480);
        String token = emisor.generarAccess(usuario());
        assertThrows(JwtException.class, () -> verificador.verificar(token));
    }

    @Test
    void rechazaTokensVencidos() {
        JwtService jwt = new JwtService(SECRETO, -1, -1);
        String vencido = jwt.generarAccess(usuario());
        assertThrows(JwtException.class, () -> jwt.verificar(vencido));
    }

    @Test
    void exigeUnSecretoDeAlMenos32Caracteres() {
        assertThrows(IllegalStateException.class, () -> new JwtService("corto", 15, 480));
    }
}
