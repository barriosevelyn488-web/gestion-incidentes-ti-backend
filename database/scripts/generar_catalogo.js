// [Majo · Asistente · Genera 07_articulos_catalogo.sql y docs/CATALOGO_INCIDENTES.md]
// Uso, desde la raíz del repo: node database/scripts/generar_catalogo.js
import { writeFileSync } from 'node:fs';
import { ARTICULOS, CATEGORIAS } from './lib/datosCatalogo.js';
import { CatalogoIncidentes } from './lib/CatalogoIncidentes.js';

const catalogo = new CatalogoIncidentes(ARTICULOS, CATEGORIAS);
writeFileSync(new URL('../07_articulos_catalogo.sql', import.meta.url), catalogo.toSql());
writeFileSync(new URL('../../docs/CATALOGO_INCIDENTES.md', import.meta.url), catalogo.toMarkdown());
process.stdout.write(`${ARTICULOS.length} artículos escritos\n`);
