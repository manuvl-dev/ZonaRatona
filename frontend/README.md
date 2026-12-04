# ZonaRatona 2.0 — Frontend (React + Tailwind CSS)

Tienda online de videojuegos y consolas en **React 18** (Vite) con diseño responsivo en **Tailwind CSS**.
Consume la API REST del backend Spring Boot (carpeta `../backend`) con autenticación **JWT**.

Equipo: Fabian Grez, Lucas Gajardo y Manuel Vargas.

## Cómo ejecutar (desarrollo)
Con el backend corriendo en el puerto 8080 (ver `../README.md`):
```bash
npm install        # solo la primera vez
npm run dev        # http://localhost:5173  (las llamadas a /api se redirigen al backend)
```
La URL de la API se configura con `VITE_API_URL` (por defecto `/api`).

## Cuentas de prueba
| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin123` | Administrador (accede a `/admin`) |
| `lvial` | `User123` | Cliente |

Pago de prueba: cualquier tarjeta de 16 dígitos se aprueba; una tarjeta **terminada en `0002`** simula un pago rechazado.
