-- [Majo · T07 · 10 usuarios y 5 categorías]
-- Los id son fijos: los artículos y los incidentes apuntan a ellos.

SET NAMES utf8mb4;
USE gestion_incidentes_ti;

INSERT INTO categorias (id, nombre, descripcion) VALUES
    (1, 'Software', 'Sistema operativo, ofimática, antivirus y licencias del equipo'),
    (2, 'Hardware', 'Equipos físicos, periféricos, impresoras y componentes'),
    (3, 'Conectividad', 'Red cableada, Wi-Fi, internet, VPN, DNS y direccionamiento'),
    (4, 'Aplicaciones', 'Sistemas del negocio: ERP, CRM, nómina, facturación y portal interno'),
    (5, 'Servicios informáticos', 'Cuentas, correo, archivos compartidos, respaldos y accesos');

INSERT INTO usuarios (id, nombre, correo, area) VALUES
    (1, 'Ana López', 'ana.lopez@empresa.test', 'Soporte TI'),
    (2, 'Carlos Pérez', 'carlos.perez@empresa.test', 'Soporte TI'),
    (3, 'Diana Morales', 'diana.morales@empresa.test', 'Contabilidad'),
    (4, 'Esteban Ramírez', 'esteban.ramirez@empresa.test', 'Contabilidad'),
    (5, 'Fernanda Castillo', 'fernanda.castillo@empresa.test', 'Recursos Humanos'),
    (6, 'Gabriel Herrera', 'gabriel.herrera@empresa.test', 'Ventas'),
    (7, 'Helena Juárez', 'helena.juarez@empresa.test', 'Ventas'),
    (8, 'Iván Méndez', 'ivan.mendez@empresa.test', 'Operaciones'),
    (9, 'Julia Orellana', 'julia.orellana@empresa.test', 'Operaciones'),
    (10, 'Kevin Santizo', 'kevin.santizo@empresa.test', 'Gerencia');
