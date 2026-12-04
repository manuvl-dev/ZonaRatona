package cl.zonaratona.api.model;

import jakarta.persistence.Embeddable;

@Embeddable
public class ItemCarrito {
    private Long productoId;
    private int cantidad;

    public ItemCarrito() {
    }

    public Long getProductoId() {
        return productoId;
    }

    public void setProductoId(Long productoId) {
        this.productoId = productoId;
    }

    public int getCantidad() {
        return cantidad;
    }

    public void setCantidad(int cantidad) {
        this.cantidad = cantidad;
    }
}
