-- Autora: Evelyn Barrios
-- Migración aditiva para autenticación JWT + Roles (ADMIN / USUARIO)
-- Segura sobre MySQL 8 local y Aiven (solo tabla usuarios de gestion_incidentes_ti)

-- Cliente en UTF-8: sin esto, Docker carga 'Crítica', 'En revisión', etc. con otra codificación.
SET NAMES utf8mb4;
USE gestion_incidentes_ti;

ALTER TABLE usuarios
  ADD COLUMN password_hash VARCHAR(255) NULL AFTER area,
  ADD COLUMN rol ENUM('ADMIN', 'USUARIO') NOT NULL DEFAULT 'USUARIO' AFTER password_hash;

-- Soporte TI = ADMIN (Ana López y Carlos Pérez); resto de áreas = USUARIO
UPDATE usuarios SET rol = 'ADMIN' WHERE id IN (1, 2);
UPDATE usuarios SET rol = 'USUARIO' WHERE id BETWEEN 3 AND 10;

-- Clave inicial de demostración para las cuentas semilla: Soporte2026!
UPDATE usuarios
SET password_hash = '$2b$10$qNrsbQzFqnLL00OKiFkP5e8KGISkUyvHyoONbLF0BYaPHZZMezPYW'
WHERE password_hash IS NULL;
