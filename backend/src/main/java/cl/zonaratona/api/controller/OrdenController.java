package cl.zonaratona.api.controller;

import cl.zonaratona.api.config.ApiVersion;
import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.model.Orden;
import cl.zonaratona.api.repository.OrdenRepository;
import cl.zonaratona.api.security.AuthUser;
import cl.zonaratona.api.security.SecurityUtil;
import cl.zonaratona.api.service.OrdenService;
import cl.zonaratona.api.service.OrdenService.SolicitudOrden;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping(ApiVersion.V1 + "/ordenes")
@Tag(name = "Órdenes", description = "Compra (también invitado), consulta propia o ADMIN, cambio de estado solo ADMIN")
public class OrdenController {

    private static final Set<String> ESTADOS = Set.of("pagada", "rechazada", "enviada", "entregada", "cancelada");

    private final OrdenRepository repo;
    private final OrdenService servicio;

    public OrdenController(OrdenRepository repo, OrdenService servicio) {
        this.repo = repo;
        this.servicio = servicio;
    }

    @Operation(summary = "Lista órdenes (ADMIN) o las propias con ?usuarioId=")
    @GetMapping
    public List<Orden> listar(@RequestParam(required = false) Long usuarioId) {
        AuthUser a = SecurityUtil.actual();
        if (usuarioId != null) {
            if (!(a.esAdmin() || a.id().equals(usuarioId))) throw prohibido();
            return repo.findByUsuarioId(usuarioId);
        }
        if (!a.esAdmin()) throw prohibido();
        return repo.findAll();
    }

    @Operation(summary = "Obtiene una orden. Las de invitado se consultan por id; las de un usuario, solo él o ADMIN")
    @GetMapping("/{id}")
    public Orden obtener(@PathVariable Long id) {
        Orden o = repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Orden no encontrada."));
        if (o.getUsuarioId() != null) {
            AuthUser a = SecurityUtil.actual();
            if (a == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión.");
            if (!(a.esAdmin() || a.id().equals(o.getUsuarioId()))) throw prohibido();
        }
        return o;
    }

    @Operation(summary = "Procesa una compra: valida stock y pago, calcula totales y descuenta el inventario")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Orden crear(@RequestBody SolicitudOrden solicitud) {
        AuthUser a = SecurityUtil.actual();
        // Con sesión, la orden siempre queda a nombre del usuario autenticado (no se confía en el cuerpo).
        Long usuarioId = a != null ? a.id() : null;
        return servicio.crear(new SolicitudOrden(usuarioId, solicitud.cliente(), solicitud.direccion(),
                solicitud.entrega(), solicitud.numeroTarjeta(), solicitud.items()));
    }

    @Operation(summary = "Cambia el estado de una orden (ADMIN)")
    @PatchMapping("/{id}")
    public Orden cambiarEstado(@PathVariable Long id, @RequestBody JsonNode cuerpo) {
        Orden o = repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Orden no encontrada."));
        String estado = cuerpo.path("estado").asText("");
        if (!ESTADOS.contains(estado)) throw new ApiException(HttpStatus.BAD_REQUEST, "Estado inválido.");
        o.setEstado(estado);
        return repo.save(o);
    }

    private ApiException prohibido() {
        return new ApiException(HttpStatus.FORBIDDEN, "No tienes permisos para esta acción.");
    }
}
