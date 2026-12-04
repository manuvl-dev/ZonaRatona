package cl.zonaratona.api.config;

import cl.zonaratona.api.model.*;
import cl.zonaratona.api.repository.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;

/** Carga los datos iniciales (categorías, productos, usuarios, órdenes) si la BD está vacía. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ObjectMapper mapper;
    private static final java.util.regex.Pattern BCRYPT = java.util.regex.Pattern.compile("^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$");

    private final PasswordEncoder encoder;
    private final CategoriaRepository categorias;
    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;
    private final OrdenRepository ordenes;
    private final CarritoRepository carritos;

    public DataSeeder(ObjectMapper mapper, PasswordEncoder encoder, CategoriaRepository categorias,
                      ProductoRepository productos, UsuarioRepository usuarios, OrdenRepository ordenes,
                      CarritoRepository carritos) {
        this.mapper = mapper;
        this.encoder = encoder;
        this.categorias = categorias;
        this.productos = productos;
        this.usuarios = usuarios;
        this.ordenes = ordenes;
        this.carritos = carritos;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (usuarios.count() > 0 || categorias.count() > 0) return;
        try (InputStream in = new ClassPathResource("seed/db.json").getInputStream()) {
            JsonNode raiz = mapper.readTree(in);
            // Los ids del seed son 1..N correlativos, por lo que la inserción en orden los conserva.
            for (JsonNode n : raiz.path("categorias")) { Categoria c = mapper.treeToValue(sinId(n), Categoria.class); categorias.save(c); }
            for (JsonNode n : raiz.path("productos")) { productos.save(mapper.treeToValue(sinId(n), Producto.class)); }
            for (JsonNode n : raiz.path("usuarios")) {
                Usuario u = mapper.treeToValue(sinId(n), Usuario.class);
                // clave es WRITE_ONLY: se lee del JSON crudo. El seed ya trae hashes BCrypt;
                // si alguna viniera en texto plano, se hashea antes de guardarla.
                String clave = n.path("clave").asText();
                u.setClave(BCRYPT.matcher(clave).matches() ? clave : encoder.encode(clave));
                usuarios.save(u);
            }
            for (JsonNode n : raiz.path("ordenes")) { ordenes.save(mapper.treeToValue(sinId(n), Orden.class)); }
            for (JsonNode n : raiz.path("carritos")) { carritos.save(mapper.treeToValue(n, Carrito.class)); }
        }
        log.info("Datos iniciales cargados: {} categorías, {} productos, {} usuarios, {} órdenes.",
                categorias.count(), productos.count(), usuarios.count(), ordenes.count());
    }

    private JsonNode sinId(JsonNode n) {
        return ((com.fasterxml.jackson.databind.node.ObjectNode) n.deepCopy()).without("id");
    }
}
