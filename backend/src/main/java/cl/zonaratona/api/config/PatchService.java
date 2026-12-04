package cl.zonaratona.api.config;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;

/** Aplica una actualización parcial (PATCH) sobre una entidad y la valida. */
@Component
public class PatchService {

    private final ObjectMapper mapper;
    private final Validator validator;

    public PatchService(ObjectMapper mapper, Validator validator) {
        this.mapper = mapper;
        this.validator = validator;
    }

    public <T> T aplicar(T entidad, JsonNode cambios, String... camposIgnorados) {
        if (cambios == null || !cambios.isObject()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El cuerpo de la petición no es válido.");
        }
        ObjectNode copia = ((ObjectNode) cambios).deepCopy();
        copia.remove("id");
        for (String campo : camposIgnorados) copia.remove(campo);
        try {
            mapper.readerForUpdating(entidad).readValue(copia);
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El cuerpo de la petición no es válido.");
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El cuerpo de la petición no es válido.");
        }
        validar(entidad);
        return entidad;
    }

    public <T> void validar(T entidad) {
        Set<ConstraintViolation<T>> violaciones = validator.validate(entidad);
        if (!violaciones.isEmpty()) throw new ConstraintViolationException(violaciones);
    }
}
