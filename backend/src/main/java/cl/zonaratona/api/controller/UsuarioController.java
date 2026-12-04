package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.config.PatchService;
import cl.zonaratona.api.model.Usuario;
import cl.zonaratona.api.repository.UsuarioRepository;
import cl.zonaratona.api.security.AuthUser;
import cl.zonaratona.api.security.SecurityUtil;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(ApiVersion.V1 + "/usuarios")
@Tag(name = "Usuarios", description = "Registro público; el resto requiere sesión (listado y borrado solo ADMIN)")
public class UsuarioController {

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;
    private final PatchService patch;

    public UsuarioController(UsuarioRepository repo, PasswordEncoder encoder, PatchService patch) {
        this.repo = repo;
        this.encoder = encoder;
        this.patch = patch;
    }

    @Operation(summary = "Lista usuarios (ADMIN)")
    @GetMapping
    public List<Usuario> listar() { return repo.findAll(); }

    @Operation(summary = "Obtiene un usuario (ADMIN o el propio usuario)")
    @GetMapping("/{id}")
    public Usuario obtener(@PathVariable Long id) {
        exigirAdminOPropio(id);
        return buscar(id);
    }

    @Operation(summary = "Registra un usuario. Sin sesión de ADMIN, el rol siempre es 'user'")
    @PostMapping
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Usuario crear(@RequestBody JsonNode datos) {
        AuthUser actual = SecurityUtil.actual();
        boolean admin = actual != null && actual.esAdmin();
        Usuario u = new Usuario();
        patch.aplicar(u, datos, "clave", "fechaRegistro", admin ? "" : "rol", admin ? "" : "activo");
        if (!admin) { u.setRol("user"); u.setActivo(true); }
        validarRol(u);
        u.setUsuario(u.getUsuario().trim());
        u.setEmail(u.getEmail().trim().toLowerCase());
        validarUnicos(u, null);
        u.setClave(encoder.encode(claveValida(datos.path("clave").asText(""), true)));
        u.setFechaRegistro(LocalDate.now());
        return repo.save(u);
    }

    @Operation(summary = "Actualiza un usuario (ADMIN o el propio; solo ADMIN cambia rol y estado)")
    @PatchMapping("/{id}")
    @Transactional
    public Usuario actualizar(@PathVariable Long id, @RequestBody JsonNode datos) {
        exigirAdminOPropio(id);
        boolean admin = SecurityUtil.actual().esAdmin();
        Usuario u = buscar(id);
        patch.aplicar(u, datos, "clave", "fechaRegistro", admin ? "" : "rol", admin ? "" : "activo");
        validarRol(u);
        u.setUsuario(u.getUsuario().trim());
        u.setEmail(u.getEmail().trim().toLowerCase());
        validarUnicos(u, id);
        String nueva = datos.path("clave").asText("");
        if (!nueva.isBlank()) u.setClave(encoder.encode(claveValida(nueva, false)));
        return repo.save(u);
    }

    @Operation(summary = "Elimina un usuario (ADMIN)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        buscar(id);
        repo.deleteById(id);
    }

    private Usuario buscar(Long id) {
        return repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado."));
    }

    private void exigirAdminOPropio(Long id) {
        AuthUser a = SecurityUtil.actual();
        if (a == null || !(a.esAdmin() || a.id().equals(id))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No tienes permisos para esta acción.");
        }
    }

    private void validarRol(Usuario u) {
        if (!List.of("admin", "user").contains(u.getRol())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selecciona un rol válido.", Map.of("rol", "Selecciona un rol válido."));
        }
    }

    private void validarUnicos(Usuario u, Long idExcluido) {
        Map<String, String> errores = new LinkedHashMap<>();
        long id = idExcluido == null ? -1L : idExcluido;
        if (repo.existsByUsuarioIgnoreCaseAndIdNot(u.getUsuario(), id)) errores.put("usuario", "El usuario ya existe.");
        if (repo.existsByEmailIgnoreCaseAndIdNot(u.getEmail(), id)) errores.put("email", "El correo ya está registrado.");
        if (!errores.isEmpty()) throw new ApiException(HttpStatus.CONFLICT, "Hay datos duplicados.", errores);
    }

    private String claveValida(String clave, boolean obligatoria) {
        String error = null;
        if (clave.isBlank()) { if (obligatoria) error = "La contraseña es obligatoria."; }
        else if (clave.length() < 6) error = "La contraseña debe tener al menos 6 caracteres.";
        else if (!clave.matches(".*[A-Z].*")) error = "La contraseña debe tener al menos una mayúscula.";
        else if (!clave.matches(".*[0-9].*")) error = "La contraseña debe tener al menos un número.";
        if (error != null) throw new ApiException(HttpStatus.BAD_REQUEST, error, Map.of("clave", error));
        return clave;
    }
}
