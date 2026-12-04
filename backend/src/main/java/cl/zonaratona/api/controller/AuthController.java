package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.model.Usuario;
import cl.zonaratona.api.repository.UsuarioRepository;
import cl.zonaratona.api.security.AuthUser;
import cl.zonaratona.api.security.JwtService;
import cl.zonaratona.api.security.SecurityUtil;
import io.jsonwebtoken.JwtException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping(ApiVersion.V1 + "/auth")
@Tag(name = "Autenticación", description = "Login, renovación de token JWT y usuario actual")
public class AuthController {

    public record LoginRequest(@NotBlank(message = "El usuario es obligatorio.") String identificador,
                               @NotBlank(message = "La contraseña es obligatoria.") String clave) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Operation(summary = "Inicia sesión con usuario o correo y devuelve access + refresh token")
    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest req) {
        String id = req.identificador().trim();
        Usuario u = usuarios.findFirstByUsuarioIgnoreCaseOrEmailIgnoreCase(id, id).orElse(null);
        if (u == null || !encoder.matches(req.clave(), u.getClave())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Usuario o contraseña incorrectos.");
        }
        if (!u.isActivo()) throw new ApiException(HttpStatus.FORBIDDEN, "Tu cuenta está desactivada.");
        return respuesta(u);
    }

    @Operation(summary = "Renueva el access token a partir de un refresh token vigente")
    @PostMapping("/refresh")
    public Map<String, Object> refresh(@Valid @RequestBody RefreshRequest req) {
        try {
            var claims = jwt.verificar(req.refreshToken(), JwtService.REFRESH);
            Usuario u = usuarios.findById(Long.valueOf(claims.getSubject()))
                    .filter(Usuario::isActivo)
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "La sesión ya no es válida."));
            return respuesta(u);
        } catch (JwtException | IllegalArgumentException e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "La sesión expiró. Inicia sesión nuevamente.");
        }
    }

    @Operation(summary = "Devuelve los datos del usuario autenticado")
    @GetMapping("/me")
    public Usuario me() {
        AuthUser actual = SecurityUtil.actual();
        return usuarios.findById(actual.id()).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sesión inválida."));
    }

    private Map<String, Object> respuesta(Usuario u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("accessToken", jwt.generarAccess(u));
        m.put("refreshToken", jwt.generarRefresh(u));
        m.put("tipo", "Bearer");
        m.put("expiraEnSegundos", jwt.segundosAccess());
        m.put("refreshExpira", jwt.expiraRefresh().toEpochMilli());
        m.put("usuario", u);
        return m;
    }
}
