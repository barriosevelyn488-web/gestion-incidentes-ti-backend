# Datos iniciales (semilla) · reglas

> Responsable: **Majo** (T07, T08). Datos **sintéticos** preparados por el equipo, permitidos por el documento siempre que sean consistentes, documentados y reproducibles. Este archivo es la documentación exigida.

## 1. Mínimos obligatorios del documento (sección 9)

| Conjunto | Mínimo | Plan del equipo | Archivo |
|---|---|---|---|
| Incidentes históricos | 150 | **150** (+ los que se registren en pruebas) | `04_seed_incidentes.sql` |
| Artículos técnicos documentados | 25 | **25** | `03_seed_articulos.sql` |
| Categorías de incidentes | 5 | **5** | `02_seed_catalogos.sql` |
| Usuarios | 10 | **10** | `02_seed_catalogos.sql` |
| Estados de incidente | 4 | Abierto, En proceso, Resuelto, Cerrado | ENUM |
| Niveles de prioridad | 4 | Baja, Media, Alta, Crítica | ENUM |

## 2. Catálogos

**Categorías** (las 5 del contexto del documento): Software, Hardware, Conectividad, Aplicaciones, Servicios informáticos.

**Usuarios**: 10 personas en al menos 5 áreas (Soporte TI, Contabilidad, Recursos Humanos, Ventas, Operaciones…). Correos únicos con dominio ficticio `@empresa.test`.

## 3. Artículos (25)

- 5 por categoría.
- 22 con `estado='Activo'` y `verificado=1` (fuentes válidas).
- 2 `Borrador` (`verificado=0`) y 1 `Inactivo` → demuestran que no se indexan ni se usan como fuentes.
- Contenido técnico real y específico (pasos numerados, comandos, rutas de menú). Incluir obligatoriamente artículos que respondan a las pruebas 1 (conectividad a internet) y 2 (error de ejecución de una aplicación).
- **No** incluir nada sobre temas ajenos a TI (garantiza que la Prueba 3 dé `Sin resultados`).

## 4. Incidentes (150) · reglas de generación

| Regla | Valor |
|---|---|
| Rango de fechas | 01/09/2026 – 27/11/2026 (≈ 13 semanas → tendencia semanal visible) |
| Horario | 07:00 – 19:00, lunes a sábado |
| Títulos | 12–18 plantillas por categoría repetidas con descripciones distintas (permite el Ind 6 "problemas frecuentes") |
| Distribución por categoría | No uniforme (una categoría claramente dominante) para que el análisis tenga hallazgos |
| Prioridad | Mezcla de las 4, con predominio de Media/Alta |
| Estado | ≈ 70 % Resuelto/Cerrado, ≈ 30 % Abierto/En proceso (más abiertos en las últimas semanas) |
| Resolución | `fecha_resolucion = fecha_creacion + duración` según prioridad: Crítica 1–8 h · Alta 4–24 h · Media 8–72 h · Baja 24–120 h |
| Abiertos / En proceso | `fecha_resolucion = NULL` |
| usuario_id | Repartido entre los 10 usuarios |

> Los porcentajes de la tabla son **la regla de diseño**; los valores reales finales se miden con SQL y se reportan en el informe (no se inventan cifras).

## 5. Verificación (guardar captura en `docs/pruebas/`)

```sql
SELECT COUNT(*) FROM usuarios;                 -- 10
SELECT COUNT(*) FROM categorias;               -- 5
SELECT COUNT(*) FROM articulos_conocimiento;   -- 25
SELECT COUNT(*) FROM incidentes;               -- >= 150
SELECT estado, COUNT(*) FROM incidentes GROUP BY estado;          -- 4 estados
SELECT prioridad, COUNT(*) FROM incidentes GROUP BY prioridad;    -- 4 prioridades
-- Debe devolver 0 filas:
SELECT id FROM incidentes
WHERE (estado IN ('Resuelto','Cerrado') AND (fecha_resolucion IS NULL OR fecha_resolucion < fecha_creacion))
   OR (estado IN ('Abierto','En proceso') AND fecha_resolucion IS NOT NULL);
```

## 6. Cómo se generan y cargan

- Orden de carga: `01_schema.sql`, `02_seed_catalogos.sql`, `03_seed_articulos.sql`, `04_seed_incidentes.sql`.
- `04_seed_incidentes.sql` no se edita a mano: se genera con `node database/scripts/generar_incidentes.js`.
- Es reproducible: usa un generador con semilla fija (`20261128`), así que dos ejecuciones producen el mismo archivo.
- Cada categoría tiene 12 títulos plantilla; los primeros pesan más para que existan problemas frecuentes.
- Quedan 45 incidentes sin resolver, elegidos con más probabilidad cuanto más recientes son. Ninguna fecha de resolución pasa del 28/11/2026 00:00.
- Artículos en borrador: 14 y 25. Artículo inactivo: 5.

## 7. Valores medidos (28/11/2026)

Medidos con `database/verificacion/conteos.sql` en un MySQL 8.0 temporal, con un esquema provisional copiado de [MODELO_DATOS.md](MODELO_DATOS.md). Hay que repetir la medición cuando exista `01_schema.sql`.

| Categoría | Artículos | Artículos activos y verificados | Incidentes |
|---|---|---|---|
| Conectividad | 5 | 5 | 45 |
| Aplicaciones | 5 | 5 | 35 |
| Software | 5 | 4 | 28 |
| Hardware | 5 | 5 | 25 |
| Servicios informáticos | 5 | 3 | 17 |
| **Total** | **25** | **22** | **150** |

- Estados: Cerrado 71, Resuelto 34, En proceso 29, Abierto 16.
- Prioridades: Media 64, Alta 38, Baja 31, Crítica 17.
- Fechas de creación: del 01/09/2026 al 27/11/2026.
- Incidentes con fechas incoherentes: 0.
