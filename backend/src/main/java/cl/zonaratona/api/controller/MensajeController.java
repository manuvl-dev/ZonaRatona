package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.model.Mensaje;
import cl.zonaratona.api.repository.MensajeRepository;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping(ApiVersion.V1 + "/mensajes")
@Tag(name = "Mensajes de contacto", description = "Envío público; lectura y gestión solo ADMIN")
public class MensajeController {

    private final MensajeRepository repo;

    public MensajeController(MensajeRepository repo) { this.repo = repo; }

    @Operation(summary = "Lista los mensajes recibidos (ADMIN)")
    @GetMapping
    public List<Mensaje> listar() { return repo.findAll(); }

    @Operation(summary = "Envía un mensaje desde el formulario de contacto")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mensaje crear(@Valid @RequestBody Mensaje m) {
        m.setId(null);
        m.setFecha(Instant.now());
        m.setLeido(false);
        return repo.save(m);
    }

    @Operation(summary = "Marca un mensaje como leído/no leído (ADMIN)")
    @PatchMapping("/{id}")
    public Mensaje marcar(@PathVariable Long id, @RequestBody JsonNode cuerpo) {
        Mensaje m = repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Mensaje no encontrado."));
        m.setLeido(cuerpo.path("leido").asBoolean(true));
        return repo.save(m);
    }

    @Operation(summary = "Elimina un mensaje (ADMIN)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) { repo.deleteById(id); }
}
