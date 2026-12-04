package cl.zonaratona.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Pruebas de integración contra la BD H2 (perfil dev), con los datos del seed. */
@SpringBootTest(properties = "server.servlet.context-path=")
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class ApiIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    private String login(String usuario, String clave) throws Exception {
        MvcResult r = mvc.perform(post("/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identificador\":\"" + usuario + "\",\"clave\":\"" + clave + "\"}"))
                .andExpect(status().isOk()).andReturn();
        return mapper.readTree(r.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void elCatalogoEsPublico() throws Exception {
        mvc.perform(get("/v1/productos")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(greaterThan(0))));
        mvc.perform(get("/v1/categorias")).andExpect(status().isOk());
    }

    @Test
    void loginCorrectoDevuelveTokensYNoExponeLaClave() throws Exception {
        mvc.perform(post("/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identificador\":\"admin\",\"clave\":\"Admin123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", not(emptyString())))
                .andExpect(jsonPath("$.refreshToken", not(emptyString())))
                .andExpect(jsonPath("$.usuario.rol").value("admin"))
                .andExpect(jsonPath("$.usuario.clave").doesNotExist());
    }

    @Test
    void loginIncorrectoDevuelve401() throws Exception {
        mvc.perform(post("/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identificador\":\"admin\",\"clave\":\"mala\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void sinTokenNoSePuedeCrearUnProducto() throws Exception {
        mvc.perform(post("/v1/productos").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void unClienteNoPuedeAdministrarProductosNiListarUsuarios() throws Exception {
        String token = login("lvial", "User123");
        mvc.perform(post("/v1/productos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
        mvc.perform(get("/v1/usuarios").header("Authorization", "Bearer " + token)).andExpect(status().isForbidden());
    }

    @Test
    void elAdminCreaYEliminaUnaCategoria() throws Exception {
        String token = login("admin", "Admin123");
        MvcResult r = mvc.perform(post("/v1/categorias").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Categoría de prueba\",\"descripcion\":\"x\",\"limitePorProducto\":2}"))
                .andExpect(status().isCreated()).andReturn();
        long id = mapper.readTree(r.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(delete("/v1/categorias/" + id).header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mvc.perform(get("/v1/categorias/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void validaCamposObligatoriosConMensajePorCampo() throws Exception {
        String token = login("admin", "Admin123");
        mvc.perform(post("/v1/categorias").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"\",\"limitePorProducto\":2}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.nombre").exists());
    }

    @Test
    void elRegistroSiempreCreaUsuariosConRolUser() throws Exception {
        mvc.perform(post("/v1/usuarios").contentType(MediaType.APPLICATION_JSON).content(
                        "{\"usuario\":\"nuevo01\",\"nombre\":\"Ana\",\"apellidos\":\"Soto\",\"email\":\"nuevo01@correo.cl\","
                                + "\"clave\":\"Clave123\",\"rol\":\"admin\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rol").value("user"));
        mvc.perform(post("/v1/usuarios").contentType(MediaType.APPLICATION_JSON).content(
                        "{\"usuario\":\"nuevo01\",\"nombre\":\"Ana\",\"apellidos\":\"Soto\",\"email\":\"otro@correo.cl\",\"clave\":\"Clave123\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errores.usuario").exists());
    }

    @Test
    void laCompraDescuentaStockYUnaTarjetaTerminadaEn0002SeRechaza() throws Exception {
        JsonNode antes = mapper.readTree(mvc.perform(get("/v1/productos/1")).andReturn().getResponse().getContentAsString());
        int stockAntes = antes.get("stock").asInt();
        String cuerpo = "{\"cliente\":{\"nombre\":\"Ana\",\"apellidos\":\"Soto\",\"email\":\"ana@correo.cl\"},"
                + "\"direccion\":{\"calle\":\"Calle 1\",\"region\":\"RM\",\"comuna\":\"Santiago\"},\"entrega\":\"domicilio\","
                + "\"numeroTarjeta\":\"%s\",\"items\":[{\"productoId\":1,\"cantidad\":1}]}";

        mvc.perform(post("/v1/ordenes").contentType(MediaType.APPLICATION_JSON).content(String.format(cuerpo, "4242424242424242")))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.estado").value("pagada"));
        JsonNode despues = mapper.readTree(mvc.perform(get("/v1/productos/1")).andReturn().getResponse().getContentAsString());
        assertEquals(stockAntes - 1, despues.get("stock").asInt());

        mvc.perform(post("/v1/ordenes").contentType(MediaType.APPLICATION_JSON).content(String.format(cuerpo, "4242424242420002")))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.estado").value("rechazada"));
        JsonNode final_ = mapper.readTree(mvc.perform(get("/v1/productos/1")).andReturn().getResponse().getContentAsString());
        assertEquals(despues.get("stock").asInt(), final_.get("stock").asInt());
    }

    @Test
    void elRefreshTokenEmiteUnNuevoAccessToken() throws Exception {
        MvcResult r = mvc.perform(post("/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"identificador\":\"admin\",\"clave\":\"Admin123\"}")).andReturn();
        String refresh = mapper.readTree(r.getResponse().getContentAsString()).get("refreshToken").asText();
        mvc.perform(post("/v1/auth/refresh").contentType(MediaType.APPLICATION_JSON).content("{\"refreshToken\":\"" + refresh + "\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accessToken", not(emptyString())));
        mvc.perform(post("/v1/auth/refresh").contentType(MediaType.APPLICATION_JSON).content("{\"refreshToken\":\"basura\"}"))
                .andExpect(status().isUnauthorized());
    }
}
