package cl.zonaratona.api.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/** Un carrito por usuario: su id es el id del usuario. */
@Entity
@Table(name = "carritos")
public class Carrito {
    @Id
    private Long id;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "carrito_items", joinColumns = @JoinColumn(name = "carrito_id"))
    private List<ItemCarrito> items = new ArrayList<>();

    public Carrito() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public List<ItemCarrito> getItems() {
        return items;
    }

    public void setItems(List<ItemCarrito> items) {
        this.items = items;
    }
}
