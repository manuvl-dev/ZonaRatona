# ZonaRatona

Tienda online de videojuegos y consolas — DSY1104 Desarrollo Fullstack II, Grupo 3
(Fabian Grez, Lucas Gajardo, Manuel Vargas).

| Carpeta / archivo | Contenido |
|---|---|
| `frontend/` | React 18 + Vite + Tailwind CSS (ver [frontend/README.md](frontend/README.md)) |
| `backend/` | API REST con Spring Boot 3, Spring Security + JWT, JPA, Swagger |
| `bbdd/zonaratona.sql` | Esquema MySQL + datos iniciales (BCrypt) |
| `documentos/` | Manual de usuario, cobertura de testing, documentación de APIs y APIs e integración (.docx) |
| `docker-compose.yml` | Levanta MySQL + backend + frontend (nginx) |
| `GUIA_DESPLIEGUE_AWS.md` | Paso a paso para publicar en AWS (EC2 + Docker) |
| `URL_PROYECTO.txt` | Plantilla con la URL del proyecto en la nube (completar al desplegar) |
| `index.html`, `login.html`, `productos.html` | Versión original en HTML (Evaluación 1) |
| `Grupo 3 ERS ZonaRatona v1.0.docx` | Especificación de Requisitos de Software |

## Requisitos

- Docker Desktop o Docker Engine.
- Docker Compose V2.
- Git (para clonar el repositorio).

## Ejecutar con Docker (recomendado)
```bash
cp .env.example .env        # y cambia DB_PASSWORD y JWT_SECRET
docker compose up -d --build
```
- Tienda: http://localhost
- Swagger UI: http://localhost/api/swagger-ui.html

## Ejecutar sin Docker (desarrollo)
```bash
# Terminal 1 — backend con BD H2 en memoria (no requiere MySQL)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev      # http://localhost:8080/api

# Terminal 2 — frontend
cd frontend && npm install && npm run dev                # http://localhost:5173
```
Para usar MySQL local: crear la BD con `bbdd/zonaratona.sql` y arrancar sin el perfil `dev`
(variables `DB_URL`, `DB_USER`, `DB_PASSWORD`).

## Pruebas
```bash
cd frontend && npm test      # Karma + Jasmine (116 pruebas, requiere Chrome); reporte en frontend/coverage/html
cd backend  && mvn test      # JUnit 5 + MockMvc (JwtServiceTest, ApiIntegrationTest)
```

## API REST (resumen)
Base de todas las rutas: `/api/v1` (por ejemplo `POST /api/v1/auth/login`). Las rutas de la tabla van relativas a esa base.
Documentación interactiva en `/api/swagger-ui.html` (botón **Authorize** para pegar el token).

| Recurso | Acceso |
|---|---|
| `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` | Login, renovación de token JWT, usuario actual |
| `GET /categorias`, `GET /productos` | Público |
| `POST/PUT/PATCH/DELETE /categorias`, `/productos` | Solo ADMIN |
| `POST /usuarios` (registro) | Público (el rol siempre es `user`) |
| `GET /usuarios`, `DELETE /usuarios/{id}` | Solo ADMIN |
| `GET/PATCH /usuarios/{id}` | ADMIN o el propio usuario |
| `POST /ordenes` | Público (compra; el backend valida stock y pago, y descuenta inventario) |
| `GET /ordenes`, `PATCH /ordenes/{id}` | ADMIN (cada usuario ve las suyas con `?usuarioId=`) |
| `GET/PUT/DELETE /carritos/{id}` | El propio usuario o ADMIN |
| `POST /mensajes` / `GET /mensajes` | Público / ADMIN |

Seguridad: contraseñas con BCrypt, access token de 15 min y refresh token de 8 h (HS256), rol leído desde la BD en cada
petición, sesión del frontend en `sessionStorage` (sobrevive a recargas) con renovación automática del token.

## Cuentas de prueba
`admin` / `Admin123` (administrador) · `lvial` / `User123` (cliente)
