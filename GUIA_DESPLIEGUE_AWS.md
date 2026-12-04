# Guía de despliegue en AWS (EC2 + Docker Compose)

Un solo servidor EC2 ejecuta los tres contenedores (MySQL, backend, frontend/nginx). Es la forma más simple de
mostrar "app en la nube + Docker". Costo: una instancia `t3.small` o `t3.micro` (revisa el nivel gratuito de tu cuenta).

## 1. Crear la instancia EC2
1. Consola AWS → **EC2 → Launch instance**.
2. Nombre `zonaratona`, AMI **Ubuntu Server 24.04 LTS**, tipo **t3.small** (con `t3.micro` el build de Maven puede quedarse sin memoria; ver nota).
3. **Key pair**: crea uno nuevo (`zonaratona.pem`) y guárdalo.
4. **Security group** (reglas de entrada): SSH (22) desde *My IP*, HTTP (80) desde `0.0.0.0/0`.
5. Almacenamiento: 20 GB. **Launch instance**.
6. (Recomendado) **Elastic IPs → Allocate → Associate** a la instancia, para que la IP no cambie al reiniciar.

## 2. Conectarse e instalar Docker
```bash
chmod 400 zonaratona.pem
ssh -i zonaratona.pem ubuntu@<IP-PUBLICA>

sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2 git
sudo usermod -aG docker ubuntu && newgrp docker
```
> Si usas `t3.micro`, agrega swap antes de construir:
> `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`

## 3. Subir el código
Opción A (GitHub): `git clone https://github.com/<usuario>/<repo>.git zonaratona && cd zonaratona`
Opción B (zip): `scp -i zonaratona.pem ZonaRatonaReact.zip ubuntu@<IP>:~` y luego `unzip ZonaRatonaReact.zip && cd ZonaRatonaReact`.

## 4. Configurar secretos y levantar
```bash
cp .env.example .env
nano .env        # define DB_PASSWORD y JWT_SECRET (>= 32 caracteres)
docker compose up -d --build
docker compose ps                # los 3 servicios deben estar "Up"
docker compose logs -f backend   # espera "Started ApiApplication"
```
Abre `http://<IP-PUBLICA>` (tienda) y `http://<IP-PUBLICA>/api/swagger-ui.html` (Swagger).

## 5. Qué mostrar el día de la entrega
1. La consola de AWS con la instancia EC2 en estado *Running* y su IP pública.
2. `docker compose ps` por SSH (contenedores corriendo).
3. La tienda en la URL pública: login `admin`, CRUD de productos, una compra.
4. Swagger UI con los endpoints y el botón **Authorize** usando el token del login.
5. El archivo `URL_PROYECTO.txt` con la URL real.

## Opcional: base de datos en Amazon RDS
1. **RDS → Create database → MySQL 8**, plantilla *Free tier*, usuario `admin`, nombre inicial `zonaratona`.
2. Security group de RDS: permitir 3306 desde el security group de la EC2.
3. Importar: `mysql -h <endpoint-rds> -u admin -p < bbdd/zonaratona.sql`
4. En `docker-compose.yml` elimina el servicio `db` (y su `depends_on`) y en `backend` define:
   `DB_URL=jdbc:mysql://<endpoint-rds>:3306/zonaratona?useSSL=true&serverTimezone=UTC`, `DB_USER=admin`, `DB_PASSWORD=<clave>`.

## Problemas frecuentes
| Síntoma | Solución |
|---|---|
| No abre la página | Revisa que el security group permita HTTP 80 y que uses `http://` (no https). |
| Backend reinicia / falla al conectar | `docker compose logs backend`; la BD tarda ~30 s en estar lista la primera vez. |
| Build se queda sin memoria | Usa `t3.small` o agrega swap (paso 2). |
| Quiero reiniciar los datos | `docker compose down -v && docker compose up -d --build` (borra el volumen de MySQL). |
