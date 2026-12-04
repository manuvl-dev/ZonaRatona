package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.config.PatchService;
import cl.zonaratona.api.model.Categoria;
import cl.zonaratona.api.repository.CategoriaRepository;
import cl.zonaratona.api.repository.ProductoRepository;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(ApiVersion.V1 + "/categorias")
@Tag(name = "Categorías", description = "Lectura pública; creación, edición y borrado solo ADMIN")
public class CategoriaController {

    private final CategoriaRepository repo;
    private final ProductoRepository productos;
    private final PatchService patch;

    public CategoriaController(CategoriaRepository repo, ProductoRepository productos, PatchService patch) {
        this.repo = repo;
        this.productos = productos;
        this.patch = patch;
    }

    @Operation(summary = "Lista todas las categorías")
    @GetMapping
    public List<Categoria> listar() { return repo.findAll(); }

    @Operation(summary = "Obtiene una categoría por id")
    @GetMapping("/{id}")
    public Categoria obtener(@PathVariable Long id) { return buscar(id); }

    @Operation(summary = "Crea una categoría (ADMIN)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Categoria crear(@Valid @RequestBody Categoria c) {
        c.setId(null);
        if (repo.existsByNombreIgnoreCase(c.getNombre().trim())) throw nombreRepetido();
        c.setNombre(c.getNombre().trim());
        return repo.save(c);
    }

    @Operation(summary = "Reemplaza una categoría (ADMIN)")
    @PutMapping("/{id}")
    public Categoria reemplazar(@PathVariable Long id, @Valid @RequestBody Categoria c) {
        buscar(id);
        if (repo.existsByNombreIgnoreCaseAndIdNot(c.getNombre().trim(), id)) throw nombreRepetido();
        c.setId(id);
        c.setNombre(c.getNombre().trim());
        return repo.save(c);
    }

    @Operation(summary = "Actualiza parcialmente una categoría (ADMIN)")
    @PatchMapping("/{id}")
    @Transactional
    public Categoria actualizar(@PathVariable Long id, @RequestBody JsonNode cambios) {
        Categoria c = patch.aplicar(buscar(id), cambios);
        if (repo.existsByNombreIgnoreCaseAndIdNot(c.getNombre().trim(), id)) throw nombreRepetido();
        return repo.save(c);
    }

    @Operation(summary = "Elimina una categoría sin productos (ADMIN)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        buscar(id);
        if (productos.existsByCategoriaId(id)) {
            throw new ApiException(HttpStatus.CONFLICT, "La categoría tiene productos asociados.");
        }
        repo.deleteById(id);
    }

    private Categoria buscar(Long id) {
        return repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Categoría no encontrada."));
    }

    private ApiException nombreRepetido() {
        return new ApiException(HttpStatus.CONFLICT, "Ya existe una categoría con ese nombre.",
                Map.of("nombre", "Ya existe una categoría con ese nombre."));
    }
}
