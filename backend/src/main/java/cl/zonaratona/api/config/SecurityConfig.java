package cl.zonaratona.api.config;

import cl.zonaratona.api.security.JwtAuthFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Configuration
@OpenAPIDefinition(
        info = @Info(title = "ZonaRatona API", version = "2.0", description = "API REST de la tienda online ZonaRatona (DSY1104)"),
        security = @SecurityRequirement(name = "bearerAuth"))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filtros(HttpSecurity http, JwtAuthFilter jwtFilter, ObjectMapper mapper) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .requestMatchers("/v1/auth/login", "/v1/auth/refresh").permitAll()
                // Catálogo público
                .requestMatchers(HttpMethod.GET, "/v1/categorias/**", "/v1/productos/**").permitAll()
                // Registro, contacto y compra (también como invitado)
                .requestMatchers(HttpMethod.POST, "/v1/usuarios", "/v1/mensajes", "/v1/ordenes").permitAll()
                // Las órdenes de invitado se consultan por id; el controlador restringe las de otros usuarios
                .requestMatchers(HttpMethod.GET, "/v1/ordenes/*").permitAll()
                // Administración
                .requestMatchers("/v1/categorias/**", "/v1/productos/**", "/v1/mensajes/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/v1/usuarios").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/v1/usuarios/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/v1/ordenes/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> escribir(res, mapper, HttpStatus.UNAUTHORIZED, "Debes iniciar sesión."))
                .accessDeniedHandler((req, res, ex) -> escribir(res, mapper, HttpStatus.FORBIDDEN, "No tienes permisos para esta acción.")))
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private void escribir(jakarta.servlet.http.HttpServletResponse res, ObjectMapper mapper, HttpStatus estado, String mensaje)
            throws java.io.IOException {
        res.setStatus(estado.value());
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        mapper.writeValue(res.getWriter(), Map.of("status", estado.value(), "message", mensaje, "errores", Map.of()));
    }

    @Bean
    public CorsConfigurationSource cors(@Value("${app.cors.allowed-origins}") String origenes) {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(Arrays.stream(origenes.split(",")).map(String::trim).toList());
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource fuente = new UrlBasedCorsConfigurationSource();
        fuente.registerCorsConfiguration("/**", c);
        return fuente;
    }
}
