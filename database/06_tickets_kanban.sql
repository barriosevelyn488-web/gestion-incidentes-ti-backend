-- Autora: Evelyn Barrios
-- Migración 06 · Tickets, Kanban y gestión de usuarios
-- Ver docs/DISENO_TICKETS_KANBAN.md. Se ejecuta una sola vez, después de 05_auth_roles.sql.
-- Solo agrega estados (En revisión, Demorado): Abierto, En proceso, Resuelto y Cerrado se conservan.

-- Cliente en UTF-8: sin esto, Docker carga 'Crítica', 'En revisión', etc. con otra codificación.
SET NAMES utf8mb4;
USE gestion_incidentes_ti;

-- 1. Estados nuevos del ciclo de vida del ticket
ALTER TABLE incidentes DROP CHECK chk_incidentes_resolucion;

ALTER TABLE incidentes
  MODIFY estado ENUM('Abierto', 'En revisión', 'En proceso', 'Demorado', 'Resuelto', 'Cerrado')
    NOT NULL DEFAULT 'Abierto';

ALTER TABLE incidentes
  ADD CONSTRAINT chk_incidentes_resolucion CHECK (
    (estado IN ('Resuelto', 'Cerrado') AND fecha_resolucion IS NOT NULL AND fecha_resolucion >= fecha_creacion)
    OR
    (estado IN ('Abierto', 'En revisión', 'En proceso', 'Demorado') AND fecha_resolucion IS NULL)
  );

-- Momento en que el usuario envió el ticket a soporte. NULL = "Sin enviar".
-- El Kanban del admin solo muestra tickets con este valor; la semilla histórica queda fuera.
ALTER TABLE incidentes
  ADD COLUMN enviado_soporte_en DATETIME NULL DEFAULT NULL AFTER fecha_resolucion,
  ADD CONSTRAINT chk_incidentes_envio CHECK (enviado_soporte_en IS NULL OR enviado_soporte_en >= fecha_creacion);

CREATE INDEX idx_inc_envio_estado ON incidentes (enviado_soporte_en, estado);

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
