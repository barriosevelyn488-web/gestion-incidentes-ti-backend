-- [Evelyn · T06 · 8 tablas con FK, CHECK, UNIQUE e índices]
-- Compatible con MySQL 8.0+ / 8.4 (InnoDB, utf8mb4) y MySQL Workbench (Reverse Engineer -> EER).

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS gestion_incidentes_ti
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE gestion_incidentes_ti;

-- =====================================================================
-- 1. CATÁLOGOS BASE
-- =====================================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(120) NOT NULL,
    correo      VARCHAR(150) NOT NULL,
    area        VARCHAR(80)  NOT NULL,
    CONSTRAINT uq_usuarios_correo UNIQUE (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS categorias (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(80)  NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    CONSTRAINT uq_categorias_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================================
-- 2. INCIDENTES (RF01 / RF06) Y BASE DE CONOCIMIENTO (RF02 / RF03)
-- =====================================================================

CREATE TABLE IF NOT EXISTS incidentes (
    id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    titulo           VARCHAR(180) NOT NULL,
    descripcion      TEXT         NOT NULL,
    categoria_id     INT UNSIGNED NOT NULL,
    prioridad        ENUM('Baja', 'Media', 'Alta', 'Crítica') NOT NULL DEFAULT 'Media',
    estado           ENUM('Abierto', 'En proceso', 'Resuelto', 'Cerrado') NOT NULL DEFAULT 'Abierto',
    fecha_creacion   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_resolucion DATETIME     NULL DEFAULT NULL,
    usuario_id       INT UNSIGNED NOT NULL,
    CONSTRAINT fk_incidentes_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorias(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_incidentes_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_incidentes_resolucion CHECK (
        (estado IN ('Resuelto', 'Cerrado') AND fecha_resolucion IS NOT NULL AND fecha_resolucion >= fecha_creacion)
        OR
        (estado IN ('Abierto', 'En proceso') AND fecha_resolucion IS NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS articulos_conocimiento (
    id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    titulo            VARCHAR(200) NOT NULL,
    problema          TEXT         NOT NULL,
    sintomas          TEXT         NOT NULL,
    causa             TEXT         NOT NULL,
    solucion          TEXT         NOT NULL,
    categoria_id      INT UNSIGNED NULL DEFAULT NULL,
    fecha_publicacion DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado            ENUM('Activo', 'Borrador', 'Inactivo') NOT NULL DEFAULT 'Borrador',
    verificado        TINYINT(1)   NOT NULL DEFAULT 0,
    indexado_en       DATETIME     NULL DEFAULT NULL,
    actualizado_en    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_articulos_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorias(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_articulos_verificado CHECK (verificado IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
