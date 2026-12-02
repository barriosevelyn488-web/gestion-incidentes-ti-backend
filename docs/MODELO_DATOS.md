# Modelo de datos · MySQL 8.0

> Base: `gestion_incidentes_ti` · `ENGINE=InnoDB` · `utf8mb4` / `utf8mb4_0900_ai_ci`.
> El contenedor crea la base y el usuario de aplicación con `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`; por eso `01_schema.sql` empieza con `USE gestion_incidentes_ti;`.
> Todas las PK y FK son `INT UNSIGNED` (si una FK no tiene el mismo tipo y signo que la PK, MySQL rechaza la clave foránea).

## 1. Diagrama

```mermaid
erDiagram
    usuarios ||--o{ incidentes : "reporta / responsable"
    categorias ||--o{ incidentes : clasifica
    categorias |o--o{ articulos_conocimiento : agrupa
    incidentes |o--o{ consultas_ia : origina
    consultas_ia ||--o| respuestas_ia : produce
    respuestas_ia ||--o{ fuentes_respuesta : cita
    articulos_conocimiento ||--o{ fuentes_respuesta : "es fuente"
    respuestas_ia ||--o| calificaciones : recibe
    incidentes ||--o{ incidente_eventos : "historial"
    usuarios |o--o{ incidente_eventos : "realiza"
```

> `05_auth_roles.sql` agrega `usuarios.password_hash` y `usuarios.rol`; `06_tickets_kanban.sql` agrega los estados `En revisión` y `Demorado`, `incidentes.enviado_soporte_en`, `usuarios.activo` y la tabla `incidente_eventos`.

## 2. Tablas

### `usuarios`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| nombre | VARCHAR(120) | NOT NULL |
| correo | VARCHAR(150) | NOT NULL, **UNIQUE** |
| area | VARCHAR(80) | NOT NULL |
| password_hash | VARCHAR(255) | NULL (bcrypt) · migración 05 |
| rol | ENUM('ADMIN','USUARIO') | NOT NULL DEFAULT 'USUARIO' · migración 05 |
| activo | TINYINT(1) | NOT NULL DEFAULT 1, CHECK (0,1) · migración 06 |

### `categorias`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| nombre | VARCHAR(80) | NOT NULL, **UNIQUE** |
| descripcion | VARCHAR(255) | NOT NULL |

### `incidentes`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| titulo | VARCHAR(180) | NOT NULL |
| descripcion | TEXT | NOT NULL |
| categoria_id | INT UNSIGNED | NOT NULL, FK → categorias(id) ON UPDATE CASCADE ON DELETE RESTRICT |
| prioridad | ENUM('Baja','Media','Alta','Crítica') | NOT NULL DEFAULT 'Media' |
| estado | ENUM('Abierto','En revisión','En proceso','Demorado','Resuelto','Cerrado') | NOT NULL DEFAULT 'Abierto' (los dos nuevos, migración 06) |
| fecha_creacion | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP |
| fecha_resolucion | DATETIME | NULL |
| enviado_soporte_en | DATETIME | NULL = sin enviar; CHECK ≥ fecha_creacion · migración 06 |
| usuario_id | INT UNSIGNED | NOT NULL, FK → usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT |

**CHECK `chk_incidentes_resolucion`** (coherencia de fechas):
```sql
CHECK (
  (estado IN ('Resuelto','Cerrado') AND fecha_resolucion IS NOT NULL AND fecha_resolucion >= fecha_creacion)
  OR (estado IN ('Abierto','En revisión','En proceso','Demorado') AND fecha_resolucion IS NULL)
)
```

### `incidente_eventos` (migración 06)
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| incidente_id | INT UNSIGNED | NOT NULL, FK → incidentes(id) ON DELETE CASCADE |
| usuario_id | INT UNSIGNED | NULL, FK → usuarios(id) ON DELETE SET NULL |
| tipo | ENUM('CREADO','EDITADO','ESTADO','COMENTARIO') | NOT NULL |
| estado_anterior | VARCHAR(20) | NULL |
| estado_nuevo | VARCHAR(20) | NULL |
| comentario | VARCHAR(1000) | NULL |
| fecha | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP |

Índice `idx_eventos_incidente (incidente_id, fecha)`.

### `articulos_conocimiento`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK (= Point ID en Qdrant) |
| titulo | VARCHAR(200) | NOT NULL |
| problema | TEXT | NOT NULL |
| sintomas | TEXT | NOT NULL |
| causa | TEXT | NOT NULL |
| solucion | TEXT | NOT NULL |
| categoria_id | INT UNSIGNED | NULL, FK → categorias(id) ON DELETE SET NULL |
| fecha_publicacion | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP |
| estado | ENUM('Activo','Borrador','Inactivo') | NOT NULL DEFAULT 'Borrador' |
| verificado | TINYINT(1) | NOT NULL DEFAULT 0, CHECK (verificado IN (0,1)) |
| indexado_en | DATETIME | NULL · última sincronización con Qdrant |
| actualizado_en | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

### `consultas_ia`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| incidente_id | INT UNSIGNED | NOT NULL, FK → incidentes(id) ON DELETE CASCADE |
| pregunta | TEXT | NOT NULL |
| fecha_consulta | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP |
| estado | ENUM('Pendiente','Respondida','Sin resultados','Error') | NOT NULL DEFAULT 'Pendiente' |
| detalle_error | VARCHAR(500) | NULL · código/mensaje técnico cuando estado = Error |

### `respuestas_ia`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| consulta_id | INT UNSIGNED | NOT NULL, **UNIQUE** (1 respuesta por consulta), FK → consultas_ia(id) ON DELETE CASCADE |
| respuesta | TEXT | NOT NULL · solución sugerida |
| pasos | JSON | NOT NULL · arreglo de pasos |
| fecha_respuesta | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP |

### `fuentes_respuesta`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| respuesta_id | INT UNSIGNED | NOT NULL, FK → respuestas_ia(id) ON DELETE CASCADE |
| articulo_id | INT UNSIGNED | NOT NULL, FK → articulos_conocimiento(id) ON DELETE RESTRICT |
| similitud | DECIMAL(5,4) | NOT NULL, CHECK (similitud BETWEEN 0 AND 1) |
| | | **UNIQUE (respuesta_id, articulo_id)** |

### `calificaciones`
| Columna | Tipo | Restricción |
|---|---|---|
| id | INT UNSIGNED AUTO_INCREMENT | PK |
| respuesta_id | INT UNSIGNED | NOT NULL, **UNIQUE** (una calificación por respuesta → 409), FK → respuestas_ia(id) ON DELETE CASCADE |
| puntuacion | TINYINT UNSIGNED | NOT NULL, CHECK (puntuacion BETWEEN 1 AND 5) |
| comentario | VARCHAR(500) | NULL |
| fecha_calificacion | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP |

## 3. Índices

| Índice | Tabla (columnas) | Para qué |
|---|---|---|
| `idx_inc_fecha_estado` | incidentes (fecha_creacion, estado) | Ind 1, 3, 4 y filtros de fecha |
| `idx_inc_cat_fecha` | incidentes (categoria_id, fecha_creacion) | Ind 2, 5, 6 y filtro por categoría (Prueba 4) |
| `idx_inc_prio_fecha` | incidentes (prioridad, fecha_creacion) | Ind 7 |
| `idx_art_fuente` | articulos_conocimiento (estado, verificado) | Validar fuentes activas y verificadas |
| `idx_cons_incidente` | consultas_ia (incidente_id, fecha_consulta) | Historial por incidente (Prueba 9) |

> Las FK ya crean índice sobre su columna. Verificar con `EXPLAIN` que las consultas analíticas usan los índices (evidencia para la sustentación).

## 4. Ejemplo de estilo (una tabla completa)

```sql
CREATE TABLE categorias (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(80)  NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    CONSTRAINT uq_categorias_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```
Las demás tablas siguen este estilo: restricciones con nombre (`pk_`, `fk_`, `uq_`, `chk_`, `idx_`) para que el diagrama EER de Workbench quede legible. Orden de creación: usuarios → categorias → incidentes → articulos_conocimiento → consultas_ia → respuestas_ia → fuentes_respuesta → calificaciones.

## 5. Preguntas de sustentación
- ¿Por qué `fecha_resolucion` es NULL en incidentes abiertos y qué la protege? (CHECK)
- ¿Por qué `fuentes_respuesta.articulo_id` usa `ON DELETE RESTRICT`? (no perder trazabilidad de respuestas pasadas; los artículos se **desactivan**, no se borran)
- ¿Por qué `respuestas_ia.consulta_id` y `calificaciones.respuesta_id` son UNIQUE?
