package cl.zonaratona.api.service;

import cl.zonaratona.api.config.ApiException;
import cl.zonaratona.api.model.*;
import cl.zonaratona.api.repository.OrdenRepository;
import cl.zonaratona.api.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/** Lógica de negocio del checkout: valida stock y pago, calcula totales y descuenta inventario. */
@Service
public class OrdenService {

    public static final int COSTO_ENVIO = 3990;
    public static final String SUFIJO_TARJETA_RECHAZADA = "0002";

    public record ItemSolicitado(Long productoId, int cantidad) {}

    public record SolicitudOrden(Long usuarioId, Cliente cliente, Direccion direccion, String entrega,
                                 String numeroTarjeta, List<ItemSolicitado> items) {}

    private final OrdenRepository ordenes;
    private final ProductoRepository productos;

    public OrdenService(OrdenRepository ordenes, ProductoRepository productos) {
        this.ordenes = ordenes;
        this.productos = productos;
    }

    @Transactional
    public Orden crear(SolicitudOrden s) {
        if (s.items() == null || s.items().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La orden debe tener al menos un producto.");
        }
        if (s.cliente() == null || s.direccion() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Faltan los datos del cliente o la dirección.");
        }
        String entrega = "retiro".equals(s.entrega()) ? "retiro" : "domicilio";
        String tarjeta = String.valueOf(s.numeroTarjeta() == null ? "" : s.numeroTarjeta()).replaceAll("\\s", "");
        if (!tarjeta.matches("\\d{13,19}")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Número de tarjeta inválido.");
        }

        String motivo = "";
        List<ItemOrden> items = new ArrayList<>();
        List<Producto> aDescontar = new ArrayList<>();
        List<Integer> cantidades = new ArrayList<>();
        int subtotal = 0;

        for (ItemSolicitado it : s.items()) {
            if (it.cantidad() < 1) throw new ApiException(HttpStatus.BAD_REQUEST, "La cantidad debe ser al menos 1.");
            Producto p = productos.findById(it.productoId())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "El producto " + it.productoId() + " no existe."));
            if (motivo.isEmpty() && (!p.isActivo() || p.getStock() < it.cantidad())) {
                motivo = "Stock insuficiente para \"" + p.getNombre() + "\".";
            }
            int precio = p.getPrecioOferta() != null && p.getPrecioOferta() < p.getPrecio() ? p.getPrecioOferta() : p.getPrecio();
            ItemOrden io = new ItemOrden();
            io.setProductoId(p.getId());
            io.setNombre(p.getNombre());
            io.setImagen(p.getImagen());
            io.setPrecio(precio);
            io.setCantidad(it.cantidad());
            items.add(io);
            aDescontar.add(p);
            cantidades.add(it.cantidad());
            subtotal += precio * it.cantidad();
        }
        if (motivo.isEmpty() && tarjeta.endsWith(SUFIJO_TARJETA_RECHAZADA)) {
            motivo = "Tarjeta rechazada por el banco emisor.";
        }

        Orden o = new Orden();
        Instant ahora = Instant.now();
        o.setFecha(ahora);
        o.setUsuarioId(s.usuarioId());
        o.setEstado(motivo.isEmpty() ? "pagada" : "rechazada");
        o.setMotivo(motivo);
        o.setCliente(s.cliente());
        o.setDireccion(s.direccion());
        o.setEntrega(entrega);
        o.setCostoEnvio("domicilio".equals(entrega) ? COSTO_ENVIO : 0);
        o.setMetodoPago("Tarjeta terminada en " + tarjeta.substring(tarjeta.length() - 4));
        o.setItems(items);
        o.setTotal(subtotal + o.getCostoEnvio());
        o = ordenes.save(o);
        o.setNumero(DateTimeFormatter.BASIC_ISO_DATE.format(ahora.atZone(ZoneOffset.UTC)) + String.format("%03d", o.getId()));
        o.setCodigo("ORDER" + String.format("%05d", o.getId()));

        if (motivo.isEmpty()) {
            for (int i = 0; i < aDescontar.size(); i++) {
                Producto p = aDescontar.get(i);
                p.setStock(Math.max(p.getStock() - cantidades.get(i), 0));
                productos.save(p);
            }
        }
        return o;
    }
}
