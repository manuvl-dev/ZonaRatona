package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.model.Carrito;
import cl.zonaratona.api.repository.CarritoRepository;
import cl.zonaratona.api.security.AuthUser;
import cl.zonaratona.api.security.SecurityUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(ApiVersion.V1 + "/carritos")
@Tag(name = "Carritos", description = "Carrito persistente del usuario (el id del carrito es el id del usuario)")
public class CarritoController {

    private final CarritoRepository repo;

    public CarritoController(CarritoRepository repo) { this.repo = repo; }

    @Operation(summary = "Obtiene el carrito del usuario (404 si aún no tiene)")
    @GetMapping("/{id}")
    public Carrito obtener(@PathVariable Long id) {
        exigirPropio(id);
        return repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Carrito no encontrado."));
    }

    @Operation(summary = "Crea o reemplaza el carrito del usuario")
    @PutMapping("/{id}")
    public Carrito guardar(@PathVariable Long id, @RequestBody Carrito c) {
        exigirPropio(id);
        c.setId(id);
        return repo.save(c);
    }

    @Operation(summary = "Vacía y elimina el carrito del usuario")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        exigirPropio(id);
        if (repo.existsById(id)) repo.deleteById(id);
    }

    private void exigirPropio(Long id) {
        AuthUser a = SecurityUtil.actual();
        if (!(a.esAdmin() || a.id().equals(id))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No tienes permisos para esta acción.");
        }
    }
}
