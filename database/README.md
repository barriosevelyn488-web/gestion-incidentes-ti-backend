# Database · MySQL 8.0

| Archivo | Responsable | Contenido |
|---|---|---|
| `01_schema.sql` | Evelyn | 8 tablas, FK, CHECK, UNIQUE, índices (ver docs/MODELO_DATOS.md) |
| `02_seed_catalogos.sql` | Majo | 10 usuarios, 5 categorías |
| `03_seed_articulos.sql` | Majo | 25 artículos técnicos |
| `04_seed_incidentes.sql` | Majo | ≥ 150 incidentes coherentes (ver docs/DATOS_SEMILLA.md) |
| `05_auth_roles.sql` | Evelyn | `password_hash` y `rol` en usuarios; cuentas demo |
| `06_tickets_kanban.sql` | Evelyn | Estados `En revisión` y `Demorado`, `incidentes.enviado_soporte_en`, `usuarios.activo` y tabla `incidente_eventos` (ver docs/DISENO_TICKETS_KANBAN.md) |
| `analitica/ind1..ind7_*.sql` | Evelyn (1,2,4,7) · Majo (3,5,6) | Consultas de los 7 indicadores |
| `verificacion/conteos.sql` | Majo | Conteos y validación de coherencia |

- Docker ejecuta los `.sql` de esta carpeta (solo el primer nivel, en orden alfabético) **la primera vez** que se crea el volumen.
- Recargar desde cero: `docker compose down -v && docker compose up -d`.
- Si tu volumen ya existía, aplica solo la migración nueva una vez: `docker compose exec -T mysql mysql -u root -p gestion_incidentes_ti < database/06_tickets_kanban.sql` (en Aiven, ejecútala desde Workbench).
- En Workbench: conexión `127.0.0.1:3307`, usuario de `.env`.
