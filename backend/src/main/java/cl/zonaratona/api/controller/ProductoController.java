package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.config.PatchService;
import cl.zonaratona.api.model.Producto;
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
@RequestMapping(ApiVersion.V1 + "/productos")
@Tag(name = "Productos", description = "Lectura pública; creación, edición y borrado solo ADMIN")
public class ProductoController {

    private final ProductoRepository repo;
    private final CategoriaRepository categorias;
    private final PatchService patch;

    public ProductoController(ProductoRepository repo, CategoriaRepository categorias, PatchService patch) {
        this.repo = repo;
        this.categorias = categorias;
        this.patch = patch;
    }

    @Operation(summary = "Lista productos; filtros opcionales por código o categoría")
    @GetMapping
    public List<Producto> listar(@RequestParam(required = false) String codigo,
                                 @RequestParam(required = false) Long categoriaId) {
        if (codigo != null) return repo.findByCodigoIgnoreCase(codigo);
        if (categoriaId != null) return repo.findByCategoriaId(categoriaId);
        return repo.findAll();
    }

    @Operation(summary = "Obtiene un producto por id")
    @GetMapping("/{id}")
    public Producto obtener(@PathVariable Long id) { return buscar(id); }

    @Operation(summary = "Crea un producto (ADMIN)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@Valid @RequestBody Producto p) {
        p.setId(null);
        normalizar(p);
        if (repo.existsByCodigoIgnoreCase(p.getCodigo())) throw codigoRepetido();
        return repo.save(p);
    }

    @Operation(summary = "Reemplaza un producto (ADMIN)")
    @PutMapping("/{id}")
    public Producto reemplazar(@PathVariable Long id, @Valid @RequestBody Producto p) {
        buscar(id);
        p.setId(id);
        normalizar(p);
        if (repo.existsByCodigoIgnoreCaseAndIdNot(p.getCodigo(), id)) throw codigoRepetido();
        return repo.save(p);
    }

    @Operation(summary = "Actualiza parcialmente un producto (ADMIN)")
    @PatchMapping("/{id}")
    @Transactional
    public Producto actualizar(@PathVariable Long id, @RequestBody JsonNode cambios) {
        Producto p = patch.aplicar(buscar(id), cambios);
        normalizar(p);
        if (repo.existsByCodigoIgnoreCaseAndIdNot(p.getCodigo(), id)) throw codigoRepetido();
        return repo.save(p);
    }

    @Operation(summary = "Elimina un producto (ADMIN)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        buscar(id);
        repo.deleteById(id);
    }

    private void normalizar(Producto p) {
        p.setCodigo(p.getCodigo().trim().toUpperCase());
        if (!categorias.existsById(p.getCategoriaId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La categoría indicada no existe.",
                    Map.of("categoriaId", "La categoría indicada no existe."));
        }
    }

    private Producto buscar(Long id) {
        return repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Producto no encontrado."));
    }

    private ApiException codigoRepetido() {
        return new ApiException(HttpStatus.CONFLICT, "Ya existe un producto con ese código.",
                Map.of("codigo", "Ya existe un producto con ese código."));
    }
}
