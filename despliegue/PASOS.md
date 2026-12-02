# Despliegue en el servidor propio

Adaptación de la guía "Conectar un proyecto al servidor". No subir esta carpeta a ningún repositorio con un `.env` dentro.

## 1. Revisar el servidor (solo lee)

```bash
clear; docker --version; docker compose version; rsync --version | head -1; id; ss -tlnp | grep -E ':84[0-9]{2}\b'; ls ~ ~/runners; df -h ~; free -h
```

## 2. Crear carpetas

```bash
mkdir -p ~/gestion-incidentes-ti/gestion-incidentes-ti-frontend ~/gestion-incidentes-ti/gestion-incidentes-ti-backend
```

## 3. Copiar los archivos (en tu computadora, PowerShell)

```powershell
cd "M:\ultimo proyecto IA2\despliegue-servidor"; scp docker-compose.yml Caddyfile desplegar.sh crear_coleccion.sh configurar_n8n.sh env.plantilla USUARIO@SERVIDOR:~/gestion-incidentes-ti/
```

## 4. Preparar el `.env` (en el servidor)

```bash
cd ~/gestion-incidentes-ti && mv env.plantilla .env && chmod 600 .env && sed -i 's/\r$//' desplegar.sh crear_coleccion.sh .env && chmod +x desplegar.sh crear_coleccion.sh
```

Claves generadas sin mostrarlas:

```bash
for v in DB_PASSWORD MYSQL_ROOT_PASSWORD N8N_ENCRYPTION_KEY N8N_WEBHOOK_SECRET JWT_SECRET; do sed -i "s|^$v=.*|$v=$(openssl rand -hex 32)|" .env; done
```

Con `nano .env`: poner el dominio en `CORS_ORIGIN` y un puerto libre en `WEB_PORT`.

## 5. Runners (uno por repositorio)

Los repositorios son de Evelyn y Majo no es administradora. Evelyn genera cada token en Settings, Actions, Runners, New self-hosted runner (dura una hora) y lo pasa por privado. Seguir la sección 6 de la guía con:

- Carpetas `~/runners/gestion-incidentes-ti-backend` y `~/runners/gestion-incidentes-ti-frontend`.
- `--url https://github.com/barriosevelyn488-web/NOMBRE_DEL_REPO`
- `--name` y `--labels` iguales al nombre del repositorio.

Los repositorios son públicos: Evelyn debe exigir aprobación para workflows de forks (Settings, Actions).

## 6. Workflows

Añadir `desplegar-backend.yml` y `desplegar-frontend.yml` como `.github/workflows/desplegar.yml` en cada repositorio, y fusionar `dev` en `main`. Solo `main` despliega. Backend primero.

## 7. Colección de Qdrant (una vez, tras el primer despliegue del backend)

```bash
cd ~/gestion-incidentes-ti && ./crear_coleccion.sh
```

## 7b. Migraciones nuevas en una base que ya existe

Los scripts de `database/` solo corren al crear el volumen. Una migración nueva se aplica a mano, por ejemplo la 07 (80 guías; es idempotente), y después se reindexa desde la app:

```bash
cd ~/gestion-incidentes-ti && set -a && . ./.env && set +a && docker compose exec -T -e MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql mysql -uroot --default-character-set=utf8mb4 "$DB_NAME" < gestion-incidentes-ti-backend/database/07_articulos_catalogo.sql
```

Las migraciones 05 y 06 no son repetibles: se aplican una sola vez.

## 8. n8n por túnel SSH

Atajo sin interfaz: `./configurar_n8n.sh` importa las credenciales y los dos flujos y los publica (las claves se piden en el terminal del servidor). Para actualizar solo el flujo 2: `docker compose exec -T n8n n8n import:workflow --input=/files/workflows/02_asistente_rag.json`, luego `n8n publish:workflow --id=ragAssistFlujo02` y `docker compose restart n8n`.


En tu computadora:

```powershell
ssh -L 5699:127.0.0.1:5678 USUARIO@SERVIDOR
```

Abrir http://localhost:5699:

1. Crear la cuenta.
2. Credenciales Header Auth: `Webhook Secret` (cabecera `x-webhook-secret`, el valor de `N8N_WEBHOOK_SECRET` del `.env`), `Gemini API Key` (`x-goog-api-key`) y `OpenAI API Key` (`Authorization`, `Bearer` y la clave).
3. Importar los dos JSON de `n8n/workflows`, reasignar credenciales y publicar.

## 9. Indexar y comprobar

Desde la web, en Base de conocimiento, pulsar Reindexar (22 artículos). Luego consultar el asistente.

```bash
curl -s http://127.0.0.1:8490/api/health
```

## 10. Cloudflare

Public Hostname: tipo HTTP, URL `IP_DEL_SERVIDOR:WEB_PORT`. Regla de caché: `/api/` en Bypass. Browser Cache TTL: respetar cabeceras.

## Pendientes y avisos

- Con `AUTH_ENABLED=false` cualquiera que entre puede editar artículos. Activarlo solo cuando el inicio de sesión del frontend (PR 17) esté fusionado.
- `05_auth_roles.sql` crea cuentas con una contraseña publicada en el repositorio: cambiarlas antes de activar el inicio de sesión.
- Falta el respaldo diario de MySQL.
