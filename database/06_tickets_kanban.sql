-- Autora: Evelyn Barrios
-- Migración 06 · Tickets, Kanban y gestión de usuarios
-- Ver docs/DISENO_TICKETS_KANBAN.md. Se ejecuta una sola vez, después de 05_auth_roles.sql.
-- Solo agrega estados: Abierto, En proceso, Resuelto y Cerrado se conservan.

USE gestion_incidentes_ti;

-- 1. Estados nuevos del ciclo de vida del ticket
ALTER TABLE incidentes DROP CHECK chk_incidentes_resolucion;

ALTER TABLE incidentes
  MODIFY estado ENUM('Abierto', 'En revisión', 'En proceso', 'En espera', 'Resuelto', 'Cerrado')
    NOT NULL DEFAULT 'Abierto';

ALTER TABLE incidentes
  ADD CONSTRAINT chk_incidentes_resolucion CHECK (
    (estado IN ('Resuelto', 'Cerrado') AND fecha_resolucion IS NOT NULL AND fecha_resolucion >= fecha_creacion)
    OR
    (estado IN ('Abierto', 'En revisión', 'En proceso', 'En espera') AND fecha_resolucion IS NULL)
  );

-- 2. Usuarios activos / desactivados por el admin
ALTER TABLE usuarios
  ADD COLUMN activo TINYINT(1) NOT NULL DEFAULT 1 AFTER rol,
  ADD CONSTRAINT chk_usuarios_activo CHECK (activo IN (0, 1));

-- 3. Historial del ticket: creación, ediciones, cambios de estado y comentarios de soporte
CREATE TABLE IF NOT EXISTS incidente_eventos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  incidente_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NULL DEFAULT NULL,
  tipo ENUM('CREADO', 'EDITADO', 'ESTADO', 'COMENTARIO') NOT NULL,
  estado_anterior VARCHAR(20) NULL DEFAULT NULL,
  estado_nuevo VARCHAR(20) NULL DEFAULT NULL,
  comentario VARCHAR(1000) NULL DEFAULT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_eventos_incidente
    FOREIGN KEY (incidente_id) REFERENCES incidentes(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_eventos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE INDEX idx_eventos_incidente ON incidente_eventos (incidente_id, fecha);
