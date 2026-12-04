package cl.zonaratona.api.config;

import org.springframework.http.HttpStatus;

import java.util.Map;

public class ApiException extends RuntimeException {
    private final HttpStatus estado;
    private final Map<String, String> errores;

    public ApiException(HttpStatus estado, String mensaje) {
        this(estado, mensaje, Map.of());
    }

    public ApiException(HttpStatus estado, String mensaje, Map<String, String> errores) {
        super(mensaje);
        this.estado = estado;
        this.errores = errores;
    }

    public HttpStatus getEstado() { return estado; }
    public Map<String, String> getErrores() { return errores; }
}
