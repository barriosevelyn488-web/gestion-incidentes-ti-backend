-- Autora: Evelyn Barrios
-- Cliente en UTF-8: sin esto, Docker carga 'Crítica', 'En revisión', etc. con otra codificación.
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS gestion_incidentes_ti;
USE gestion_incidentes_ti;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  area VARCHAR(80) NOT NULL,
  CONSTRAINT uq_usuarios_correo UNIQUE (correo)
);

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  CONSTRAINT uq_categorias_nombre UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS incidentes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  prioridad ENUM('Baja', 'Media', 'Alta', 'Crítica') NOT NULL DEFAULT 'Media',
  estado ENUM('Abierto', 'En proceso', 'Resuelto', 'Cerrado') NOT NULL DEFAULT 'Abierto',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_resolucion DATETIME NULL DEFAULT NULL,
  usuario_id INT UNSIGNED NOT NULL,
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
);

CREATE TABLE IF NOT EXISTS articulos_conocimiento (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  problema TEXT NOT NULL,
  sintomas TEXT NOT NULL,
  causa TEXT NOT NULL,
  solucion TEXT NOT NULL,
  categoria_id INT UNSIGNED NULL DEFAULT NULL,
  fecha_publicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('Activo', 'Borrador', 'Inactivo') NOT NULL DEFAULT 'Borrador',
  verificado TINYINT(1) NOT NULL DEFAULT 0,
  indexado_en DATETIME NULL DEFAULT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_articulos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_articulos_verificado CHECK (verificado IN (0, 1))
);

CREATE TABLE IF NOT EXISTS consultas_ia (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  incidente_id INT UNSIGNED NOT NULL,
  pregunta TEXT NOT NULL,
  fecha_consulta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('Pendiente', 'Respondida', 'Sin resultados', 'Error') NOT NULL DEFAULT 'Pendiente',
  detalle_error VARCHAR(500) NULL DEFAULT NULL,
  CONSTRAINT fk_consultas_incidente
    FOREIGN KEY (incidente_id) REFERENCES incidentes(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS respuestas_ia (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  consulta_id INT UNSIGNED NOT NULL,
  respuesta TEXT NOT NULL,
  pasos JSON NOT NULL,
  fecha_respuesta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_respuestas_consulta UNIQUE (consulta_id),
  CONSTRAINT fk_respuestas_consulta
    FOREIGN KEY (consulta_id) REFERENCES consultas_ia(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fuentes_respuesta (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  respuesta_id INT UNSIGNED NOT NULL,
  articulo_id INT UNSIGNED NOT NULL,
  similitud DECIMAL(5, 4) NOT NULL,
  CONSTRAINT uq_fuentes_respuesta_articulo UNIQUE (respuesta_id, articulo_id),
  CONSTRAINT fk_fuentes_respuesta
    FOREIGN KEY (respuesta_id) REFERENCES respuestas_ia(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_fuentes_articulo
    FOREIGN KEY (articulo_id) REFERENCES articulos_conocimiento(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_fuentes_similitud CHECK (similitud BETWEEN 0 AND 1)
);

CREATE TABLE IF NOT EXISTS calificaciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  respuesta_id INT UNSIGNED NOT NULL,
  puntuacion TINYINT UNSIGNED NOT NULL,
  comentario VARCHAR(500) NULL DEFAULT NULL,
  fecha_calificacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_calificaciones_respuesta UNIQUE (respuesta_id),
  CONSTRAINT fk_calificaciones_respuesta
    FOREIGN KEY (respuesta_id) REFERENCES respuestas_ia(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_calificaciones_puntuacion CHECK (puntuacion BETWEEN 1 AND 5)
);

CREATE INDEX idx_inc_fecha_estado ON incidentes (fecha_creacion, estado);
CREATE INDEX idx_inc_cat_fecha ON incidentes (categoria_id, fecha_creacion);
CREATE INDEX idx_inc_prio_fecha ON incidentes (prioridad, fecha_creacion);
CREATE INDEX idx_art_fuente ON articulos_conocimiento (estado, verificado);
CREATE INDEX idx_cons_incidente ON consultas_ia (incidente_id, fecha_consulta);
