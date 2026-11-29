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
