// [Majo · Asistente · Convierte el catálogo en SQL y en documento]
// Una sola fuente (datosCatalogo.js) para los dos archivos: nunca quedan desfasados.
export class CatalogoIncidentes {
  constructor(articulos, categorias) {
    this.articulos = articulos;
    this.categorias = categorias;
  }

  // Texto entre comillas para MySQL: se duplican las comillas y las barras.
  literal(texto) {
    return `'${String(texto).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
  }

  fila(articulo) {
    const campos = [articulo.titulo, articulo.problema, articulo.sintomas, articulo.causa, articulo.solucion]
      .map((t) => this.literal(t))
      .join(', ');
    return `SELECT ${campos}, ${articulo.categoria}, 'Activo', 1`;
  }

  // Idempotente: un artículo cuyo título ya existe no se repite, así se puede aplicar una base con datos.
  toSql() {
    const encabezado = [
      '-- [Majo · Asistente · 80 artículos del catálogo de incidentes de TI]',
      '-- Generado por database/scripts/generar_catalogo.js; no se edita a mano.',
      '-- Se aplica una sola vez sobre una base existente (o con las demás semillas en una nueva).',
      '-- Todos quedan Activo y verificado: después hay que reindexar la base de conocimiento.',
      '',
      'SET NAMES utf8mb4;',
      'USE gestion_incidentes_ti;',
      '',
    ];
    const inserciones = this.articulos.map(
      (a) =>
        `INSERT INTO articulos_conocimiento\n    (titulo, problema, sintomas, causa, solucion, categoria_id, estado, verificado)\n` +
        `${this.fila(a)} FROM DUAL\n` +
        `WHERE NOT EXISTS (SELECT 1 FROM articulos_conocimiento WHERE titulo = ${this.literal(a.titulo)});`,
    );
    return `${[...encabezado, ...inserciones].join('\n')}\n`;
  }

  toMarkdown() {
    const lineas = [
      '# Catálogo de incidentes de TI que pueden ocurrir',
      '',
      'Documento con los incidentes más comunes de la mesa de ayuda de **Incidentes TI** y la guía para resolverlos.',
      'Es la base con la que responde el asistente: cada guía se carga como artículo verificado en MySQL y se indexa en Qdrant por medio de n8n (Flujo 1).',
      'Incluye también las guías del proceso de soporte: cómo registrar, enviar y seguir un ticket.',
      'El asistente solo contesta con esta información y con los artículos de la base de conocimiento.',
      '',
      `Total: **${this.articulos.length} guías** en ${Object.keys(this.categorias).length} categorías.`,
      '',
      '> Fuente única: `database/scripts/lib/datosCatalogo.js`. Este documento y `database/07_articulos_catalogo.sql` se generan con `node database/scripts/generar_catalogo.js`.',
      '',
    ];
    for (const [id, nombre] of Object.entries(this.categorias)) {
      lineas.push(`## ${nombre}`, '');
      for (const articulo of this.articulos.filter((a) => a.categoria === Number(id))) {
        lineas.push(
          `### ${articulo.titulo}`,
          '',
          `- **Qué ocurre:** ${articulo.problema}`,
          `- **Cómo se nota:** ${articulo.sintomas}`,
          `- **Causa habitual:** ${articulo.causa}`,
          `- **Qué hacer:** ${articulo.solucion}`,
          '',
        );
      }
    }
    return `${lineas.join('\n')}`;
  }
}
