# Informe de análisis de datos

> Responsables: Evelyn (Ind 1, 2, 4, 7) · Majo (Ind 3, 5, 6 y conclusiones). Se exporta a `docs/INFORME_ANALITICA.pdf` (T41/T42).
> **Regla:** toda cifra de este informe sale directamente de una consulta SQL ejecutada sobre MySQL 8 (`gestion_incidentes_ti`).

## 1. Datos analizados
- Periodo: **2026-09-01** a **2026-11-27** · Incidentes: **150** · Categorías: **5** · Prioridades: **4** · Estados: **4**
- Origen: semilla documentada en [DATOS_SEMILLA.md](DATOS_SEMILLA.md) validada en Aiven MySQL 8 (`0` registros con fechas incoherentes).

## 2. Indicadores

### Indicador 1 · Total de incidentes registrados por periodo
**Pregunta de negocio:** ¿Cómo se reparte el volumen mensual de incidentes atendidos por el área de soporte TI durante el trimestre evaluado?

**Consulta SQL (`database/analitica/ind1_total_periodo.sql`):**
```sql
SELECT
  DATE_FORMAT(fecha_creacion, '%Y-%m') AS periodo,
  COUNT(*) AS incidentes,
  ROUND(COUNT(*) * 100 / (SELECT COUNT(*) FROM incidentes), 2) AS porcentaje
FROM incidentes
GROUP BY periodo
ORDER BY periodo ASC;
```

**Resultado (`docs/pruebas/T22_ind1_total_periodo.txt`):**

| Periodo | Incidentes | Porcentaje (%) |
|---|---:|---:|
| 2026-09 | 53 | 35.33 |
| 2026-10 | 53 | 35.33 |
| 2026-11 | 44 | 29.33 |
| **Total** | **150** | **100.00** |

**Interpretación:** La carga operativa se mantuvo estable entre septiembre y octubre con 53 casos mensuales cada uno (70.66 % del trimestre acumulado), mientras que en noviembre registra 44 incidentes hasta el día 27. Este volumen constante confirma una demanda sostenida de aproximadamente 12 a 13 reportes por semana sobre la mesa de ayuda.

---

### Indicador 2 · Incidentes por categoría
**Pregunta de negocio:** ¿Qué áreas técnicas concentran la mayor cantidad de reportes de soporte y requieren prioridad en documentación preventiva?

**Consulta SQL (`database/analitica/ind2_por_categoria.sql`):**
```sql
SELECT
  c.id AS categoria_id,
  c.nombre AS categoria,
  COUNT(i.id) AS frecuencia,
  ROUND(COUNT(i.id) * 100 / (SELECT COUNT(*) FROM incidentes), 2) AS porcentaje
FROM incidentes i
JOIN categorias c ON i.categoria_id = c.id
GROUP BY c.id, c.nombre
ORDER BY frecuencia DESC, c.nombre ASC;
```

**Resultado (`docs/pruebas/T22_ind2_por_categoria.txt`):**

| ID | Categoría | Frecuencia | Porcentaje (%) |
|---:|---|---:|---:|
| 3 | Conectividad | 45 | 30.00 |
| 4 | Aplicaciones | 35 | 23.33 |
| 1 | Software | 28 | 18.67 |
| 2 | Hardware | 25 | 16.67 |
| 5 | Servicios informáticos | 17 | 11.33 |

**Interpretación:** **Conectividad** (30.00 %) y **Aplicaciones** (23.33 %) concentran más de la mitad de todos los incidentes del trimestre (80 de 150 reportes). Para el equipo de soporte TI, esto demuestra que reforzar guías verificadas de red, VPN, Wi-Fi y fallos de ERP/CRM en la base de conocimiento tiene el mayor impacto directo en reducir tiempos de atención.

---

### Indicador 3 · Tendencia temporal semanal y diaria _(Majo · T41)_
**Pregunta de negocio:** _(completar en T41 con `database/analitica/ind3_tendencia.sql` y `docs/pruebas/T23_ind3_tendencia.txt`)_

---

### Indicador 4 · Tasa de resolución de incidentes
**Pregunta de negocio:** ¿Qué proporción del total de incidentes reportados ya fue solucionada frente a la carga que continúa abierta o en atención?

**Consulta SQL (`database/analitica/ind4_tasa_resolucion.sql`):**
```sql
SELECT
  COUNT(*) AS total,
  SUM(CASE WHEN estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) AS resueltos,
  SUM(CASE WHEN estado IN ('Abierto', 'En proceso') THEN 1 ELSE 0 END) AS pendientes,
  ROUND(
    SUM(CASE WHEN estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) * 100 / COUNT(*),
    2
  ) AS tasa_resolucion_pct
FROM incidentes;
```

**Resultado (`docs/pruebas/T22_ind4_tasa_resolucion.txt`):**

| Total incidentes | Resueltos / Cerrados | Pendientes (Abierto + En proceso) | Tasa de resolución (%) |
|---:|---:|---:|---:|
| 150 | 105 | 45 | 70.00 |

**Interpretación:** El departamento alcanza una **tasa de resolución del 70.00 %** (71 cerrados y 34 resueltos), manteniendo un 30.00 % (45 casos: 29 en proceso y 16 abiertos) en bandeja activa. Incorporar el asistente RAG sobre esos 45 tickets pendientes permite agilizar el diagnóstico inicial reutilizando soluciones ya probadas.

---

### Indicador 5 · Tiempo promedio de resolución por categoría _(Majo · T41)_
**Pregunta de negocio:** _(completar en T41 con `database/analitica/ind5_tiempo_resolucion.sql` y `docs/pruebas/T23_ind5_tiempo_resolucion.txt`)_

---

### Indicador 6 · Categoría más recurrente y problemas frecuentes _(Majo · T41)_
**Pregunta de negocio:** _(completar en T41 con `database/analitica/ind6_categoria_recurrente.sql` y `docs/pruebas/T23_ind6_categoria_recurrente.txt`)_

---

### Indicador 7 · Incidentes por prioridad
**Pregunta de negocio:** ¿Cuál es el nivel de urgencia de los incidentes que recibe soporte TI y cuántos casos exigen atención inmediata?

**Consulta SQL (`database/analitica/ind7_por_prioridad.sql`):**
```sql
SELECT
  prioridad,
  COUNT(*) AS frecuencia,
  ROUND(COUNT(*) * 100 / (SELECT COUNT(*) FROM incidentes), 2) AS porcentaje
FROM incidentes
GROUP BY prioridad
ORDER BY FIELD(prioridad, 'Crítica', 'Alta', 'Media', 'Baja');
```

**Resultado (`docs/pruebas/T22_ind7_por_prioridad.txt`):**

| Prioridad | Frecuencia | Porcentaje (%) |
|---|---:|---:|
| Crítica | 17 | 11.33 |
| Alta | 38 | 25.33 |
| Media | 64 | 42.67 |
| Baja | 31 | 20.67 |

**Interpretación:** La prioridad **Media** agrupa el mayor bloque operativo (42.67 %), pero más de un tercio de los tickets (**36.66 %**, 55 incidentes sumando **Alta** y **Crítica**) corresponde a afectaciones urgentes del negocio. Contar con respuestas guiadas inmediatas en el panel RAG ayuda a que los técnicos atiendan primero las fallas críticas sin perder tiempo buscando manuales dispersos.

---

## 3. Conclusiones (mínimo 3, cada una con su evidencia) _(Majo · T41)_

| # | Conclusión | Evidencia (indicador y cifra) | Recomendación |
|---|---|---|---|
| 1 | | Ind _ : ____ | |
| 2 | | Ind _ : ____ | |
| 3 | | Ind _ : ____ | |

## 4. Relación con el asistente RAG
- Categorías con más incidentes (**Conectividad: 45** y **Aplicaciones: 35**) cuentan apenas con **5 artículos cada una** en la KB inicial (misma cantidad que Servicios informáticos con solo 17 incidentes), lo que evidencia dónde conviene ampliar primero artículos verificados.
- Calificación promedio de respuestas IA (`AVG(puntuacion)` en `calificaciones`) y % de consultas `Sin resultados` se consolidan tras las pruebas funcionales P01–P10.

## 5. Limitaciones
- Datos iniciales sintéticos controlados sobre un periodo de ~13 semanas (`2026-09-01` a `2026-11-27`) con reglas de integridad de estados y fechas verificadas en MySQL 8.
