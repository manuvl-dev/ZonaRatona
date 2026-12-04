# ZonaRatona — Backend

API REST desarrollada con **Spring Boot 3**, encargada de gestionar la lógica de negocio de ZonaRatona 2.0.

**Tecnologías utilizadas:**
- Java
- Spring Boot 3
- Spring Security
- JWT (JSON Web Token)
- Spring Data JPA / Hibernate
- MySQL 8.4
- Swagger / OpenAPI
- Maven

## Requisitos

- Java (versión compatible con el proyecto).
- Maven.
- MySQL 8.4 (si se ejecuta sin Docker).

## Ejecución en desarrollo

Desde la carpeta `backend/`:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

El perfil `dev` utiliza una base de datos H2 en memoria, por lo que no requiere una instalación de MySQL.

## Ejecución con Docker

Desde la raíz del repositorio:

```bash
docker compose up -d --build
```

Docker Compose inicia los servicios de MySQL, Spring Boot y Nginx.

## Configuración

Las conexiones y credenciales se configuran mediante variables de entorno:

| Variable | Descripción |
|---|---|
| `DB_URL` | URL de conexión a MySQL |
| `DB_USER` | Usuario de la base de datos |
| `DB_PASSWORD` | Contraseña de MySQL |
| `JWT_SECRET` | Clave utilizada para firmar los tokens JWT |

## Documentación API

Swagger UI:

```text
http://localhost/api/swagger-ui.html
```

La API utiliza autenticación JWT para proteger los endpoints que requieren autorización.

## Pruebas

Ejecutar las pruebas unitarias y de integración:

```bash
mvn test
```

Las pruebas utilizan JUnit 5 y MockMvc.