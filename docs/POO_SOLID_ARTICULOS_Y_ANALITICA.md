# POO y SOLID en artículos, indexación y analítica 3, 5 y 6 (Majo)

## Clases

| Capa | Clase | Hereda de | Responsabilidad |
|---|---|---|---|
| Entidad | `Articulo` | `BaseEntity` | Datos del artículo, si es indexable y sus formas de salida (REST y n8n) |
| Modelo | `ArticuloModel`, `TendenciasModel` | `BaseModel` | Solo SQL parametrizado |
| Servicio | `ArticulosService` | `BaseService` | Reglas de negocio de la base de conocimiento |
| Servicio | `IndexacionService` | `BaseService` | Avisar a n8n y registrar `indexado_en` |
| Servicio | `TendenciasService` | `BaseService` | Forma de los indicadores 3, 5 y 6 |
| Controlador | `ArticulosController`, `TendenciasController` | `BaseController` | Leer la petición y responder |
| Semilla | `Azar`, `GeneradorIncidentes`, `EscritorSql` | | Azar reproducible, reglas de los datos y escritura del SQL |
| Vista (repo frontend) | `PaginaAsistente`, `FormularioIncidente` | | Coordinar la pantalla del asistente; validar y registrar un problema nuevo |

## SOLID, con dónde verlo

- **S (una sola responsabilidad):** `ArticulosService` aplica reglas y delega la sincronización en `IndexacionService`. En la semilla, generar los datos y escribir el SQL son clases distintas.
- **O (abierto a extensión, cerrado a cambios):** para otra granularidad de tendencia se agrega una entrada en `SQL_TENDENCIA`; el validador y el servicio la aceptan sin cambiar.
- **L (sustitución):** `Articulo` redefine `toJSON()` de `BaseEntity` y sigue devolviendo un objeto serializable.
- **I (interfaces pequeñas):** `IndexacionService` solo usa `syncArticulo` y `guardarIndexadoEn`; en las pruebas basta un objeto con esos métodos.
- **D (inversión de dependencias):** servicios y controladores reciben sus colaboradores por el constructor, con una instancia concreta por defecto (no hay abstracciones declaradas, porque JavaScript no tiene interfaces). `tests/indexacion.test.js` y `tests/articulos.test.js` los sustituye sin red ni base de datos.

## Límites

- Las rutas y los validadores siguen siendo declarativos (arreglos de `express-validator`), como en el resto del backend.
- En el frontend solo la vista del asistente usa clases; los componentes y las demás páginas son funciones.
- JavaScript no tiene interfaces: el contrato entre clases se respeta por los métodos que se usan.
- Los modelos obtienen la conexión desde `BaseModel` (`Database.getInstance()`), no por constructor.
- El SQL de `database/` y los flujos de n8n no son código orientado a objetos y no cambian.

## Verificación de que no cambió el comportamiento

Antes y después se capturaron 41 peticiones a artículos y analítica con un n8n simulado: respuestas y envíos idénticos. `04_seed_incidentes.sql` regenerado es idéntico al anterior.
