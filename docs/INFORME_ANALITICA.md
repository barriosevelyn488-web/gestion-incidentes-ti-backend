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

### Indicador 3 · Tendencia temporal semanal y diaria
**Pregunta de negocio:** ¿El volumen de incidentes está creciendo, bajando o se mantiene, y qué semanas fueron atípicas?

**Consulta SQL (`database/analitica/ind3_tendencia.sql`, versión semanal sin filtros):**
```sql
WITH semanas AS (
  SELECT YEARWEEK(fecha_creacion, 3) AS semana, MIN(DATE(fecha_creacion)) AS inicio, COUNT(*) AS total
  FROM incidentes
  GROUP BY YEARWEEK(fecha_creacion, 3)
)
SELECT CONCAT(LEFT(semana, 4), '-W', RIGHT(semana, 2)) AS periodo, inicio, total,
       total - LAG(total) OVER (ORDER BY semana) AS variacion
FROM semanas
ORDER BY semana;
```

**Resultado (`docs/pruebas/T23_ind3_tendencia.txt`, incluye también la versión diaria):**

| Semana ISO | Primer día con casos | Incidentes | Variación |
|---|---|---:|---:|
| 2026-W36 | 2026-09-01 | 10 | — |
| 2026-W37 | 2026-09-08 | 15 | +5 |
| 2026-W38 | 2026-09-14 | 13 | -2 |
| 2026-W39 | 2026-09-22 | 12 | -1 |
| 2026-W40 | 2026-09-28 | 10 | -2 |
| 2026-W41 | 2026-10-05 | 17 | +7 |
| 2026-W42 | 2026-10-13 | 7 | -10 |
| 2026-W43 | 2026-10-19 | 14 | +7 |
| 2026-W44 | 2026-10-27 | 8 | -6 |
| 2026-W45 | 2026-11-02 | 14 | +6 |
| 2026-W46 | 2026-11-09 | 16 | +2 |
| 2026-W47 | 2026-11-16 | 5 | -11 |
| 2026-W48 | 2026-11-23 | 9 | +4 |

**Gráfico (dashboard, sin filtros):**

![Tendencia semanal de incidentes](pruebas/T41_ind3_tendencia.png)

**Interpretación:** No hay una tendencia sostenida de crecimiento ni de caída. En 13 semanas el volumen oscila entre **5** (W47) y **17** incidentes (W41), con un promedio de **11.54** por semana. Las semanas de los extremos pueden ser parciales: los datos empiezan el martes 01/09 y terminan el viernes 27/11. Con tan pocos casos por semana, una variación aislada no basta para afirmar que algo cambió.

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

### Indicador 5 · Tiempo promedio de resolución por categoría
**Pregunta de negocio:** ¿Cuánto tarda en resolverse un incidente según su categoría?

**Consulta SQL (`database/analitica/ind5_tiempo_resolucion.sql`, sin filtros):**
```sql
SELECT c.nombre AS categoria, COUNT(*) AS resueltos,
       ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS promedio_horas,
       ROUND(MIN(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS min_horas,
       ROUND(MAX(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS max_horas
FROM incidentes i
INNER JOIN categorias c ON c.id = i.categoria_id
WHERE i.estado IN ('Resuelto', 'Cerrado')
GROUP BY c.id, c.nombre
ORDER BY promedio_horas DESC, c.nombre;
```

**Resultado (`docs/pruebas/T23_ind5_tiempo_resolucion.txt`):**

| Categoría | Resueltos | Promedio (h) | Mínimo (h) | Máximo (h) |
|---|---:|---:|---:|---:|
| Servicios informáticos | 12 | 47.23 | 4.87 | 108.20 |
| Conectividad | 37 | 36.36 | 1.28 | 115.60 |
| Software | 18 | 31.56 | 3.55 | 110.67 |
| Aplicaciones | 24 | 27.53 | 3.45 | 112.27 |
| Hardware | 14 | 18.96 | 1.08 | 41.82 |

**Consulta complementaria (promedio por prioridad):**
```sql
SELECT prioridad, COUNT(*) AS resueltos,
       ROUND(AVG(TIMESTAMPDIFF(MINUTE, fecha_creacion, fecha_resolucion)) / 60, 2) AS promedio_horas
FROM incidentes
WHERE estado IN ('Resuelto', 'Cerrado')
GROUP BY prioridad
ORDER BY promedio_horas;
```

| Prioridad | Resueltos | Promedio (h) |
|---|---:|---:|
| Crítica | 14 | 4.46 |
| Alta | 27 | 14.38 |
| Media | 47 | 37.41 |
| Baja | 17 | 70.45 |

**Gráfico (dashboard, sin filtros):**

![Tiempo promedio por categoría](pruebas/T41_ind5_tiempo.png)

**Interpretación:** Sobre los 105 incidentes resueltos o cerrados, **Servicios informáticos** tiene el promedio más alto (**47.23 h**) y **Hardware** el más bajo (**18.96 h**). La diferencia no debe leerse como que un área sea más lenta: la prioridad pesa mucho más (de 4.46 h en Crítica a 70.45 h en Baja) y las categorías tienen mezclas distintas. En Servicios informáticos el 75.00 % de los resueltos es Baja o Media; en Hardware, el 35.71 %.

---

### Indicador 6 · Categoría más recurrente y problemas frecuentes
**Pregunta de negocio:** ¿Qué categoría concentra más incidentes y cuáles son sus problemas repetidos?

**Consulta SQL:** `database/analitica/ind6_categoria_recurrente.sql` (`DENSE_RANK` ordena las categorías y `ROW_NUMBER` toma los 3 títulos más repetidos de cada una).

**Resultado (`docs/pruebas/T23_ind6_categoria_recurrente.txt`):**

| Categoría (total, % del total) | Problema | Ocurrencias | % en la categoría |
|---|---|---:|---:|
| Conectividad (45, 30.00 %) | Sin acceso a internet | 15 | 33.33 |
| | Wi-Fi conectado pero sin navegación | 13 | 28.89 |
| | La VPN no conecta | 4 | 8.89 |
| Aplicaciones (35, 23.33 %) | El ERP se cierra en el módulo de facturación | 13 | 37.14 |
| | El CRM no permite iniciar sesión | 5 | 14.29 |
| | La aplicación no inicia por un componente faltante | 4 | 11.43 |
| Software (28, 18.67 %) | Windows no termina de actualizarse | 6 | 21.43 |
| | Excel se cierra al abrir un archivo | 3 | 10.71 |
| | Office muestra producto sin licencia | 3 | 10.71 |
| Hardware (25, 16.67 %) | El equipo no enciende | 5 | 20.00 |
| | La impresora no imprime | 5 | 20.00 |
| | Disco duro casi lleno | 3 | 12.00 |
| Servicios informáticos (17, 11.33 %) | Cuenta de usuario bloqueada | 6 | 35.29 |
| | El correo no envía mensajes | 2 | 11.76 |
| | Restablecer contraseña | 2 | 11.76 |

**Gráfico (dashboard, filtrado hasta el 27/11/2026, el fin del periodo del informe):**

![Problemas más frecuentes](pruebas/T41_ind6_recurrente.png)

**Interpretación:** **Conectividad** es la categoría más recurrente (45 de 150). Dentro de ella, dos problemas explican **28 de los 45** casos (62.22 %). En Aplicaciones, un solo problema, el cierre del ERP en facturación, reúne **13 de 35** (37.14 %).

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

## 3. Conclusiones (mínimo 3, cada una con su evidencia)

| # | Conclusión | Evidencia (indicador y cifra) | Recomendación |
|---|---|---|---|
| 1 | Tres problemas repetidos concentran más de una cuarta parte de la demanda. | Ind 6: "Sin acceso a internet" (15), "El ERP se cierra en el módulo de facturación" (13) y "Wi-Fi conectado pero sin navegación" (13) suman 41 de 150 (27.33 %). | Atacar la causa de esos tres antes que casos aislados: revisar DHCP, DNS y puntos de acceso, y escalar el cierre del ERP al proveedor. |
| 2 | Conectividad es el principal foco y está muy concentrado en la falta de navegación. | Ind 6: 45 de 150 incidentes (30.00 %); dos problemas de navegación son 28 de esos 45 (62.22 %). | Publicar para esos dos problemas una guía de primer nivel y mantener sus artículos verificados en la base de conocimiento. |
| 3 | El tiempo de resolución depende sobre todo de la prioridad, así que comparar categorías sin separarla engaña. | Ind 5: de 4.46 h (Crítica) a 70.45 h (Baja); Servicios informáticos (47.23 h) tiene 75.00 % de resueltos Baja o Media frente a 35.71 % en Hardware (18.96 h). | Fijar metas de atención por prioridad y revisar las categorías dentro de cada nivel. |
| 4 | La demanda no muestra una tendencia sostenida; varía de una semana a otra. | Ind 3: entre 5 y 17 incidentes por semana, promedio 11.54 en 13 semanas. | Dimensionar el soporte para picos cercanos a 17 casos y no solo para el promedio. |

## 4. Relación con el asistente RAG
- Categorías con más incidentes (**Conectividad: 45** y **Aplicaciones: 35**) cuentan apenas con **5 artículos cada una** en la KB inicial (misma cantidad que Servicios informáticos con solo 17 incidentes), lo que evidencia dónde conviene ampliar primero artículos verificados.
- Calificación promedio de respuestas IA (`AVG(puntuacion)` en `calificaciones`) y % de consultas `Sin resultados` se consolidan tras las pruebas funcionales P01–P10.

## 5. Limitaciones
- Datos iniciales sintéticos controlados sobre un periodo de ~13 semanas (`2026-09-01` a `2026-11-27`) con reglas de integridad de estados y fechas verificadas en MySQL 8.
