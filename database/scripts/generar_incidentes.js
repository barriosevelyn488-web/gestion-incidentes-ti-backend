// [Majo · T08 · Genera 04_seed_incidentes.sql (reproducible)]
// Uso, desde la raíz del repo: node database/scripts/generar_incidentes.js

import { writeFileSync } from 'node:fs';
import { Azar } from './lib/Azar.js';
import { GeneradorIncidentes } from './lib/GeneradorIncidentes.js';
import { EscritorSql } from './lib/EscritorSql.js';
import { CATEGORIAS, CONTEXTOS, LUGARES, PRIORIDADES } from './lib/catalogos.js';

const SEMILLA = 20261128;
const CONFIGURACION = {
  inicio: Date.UTC(2026, 8, 1),
  fin: Date.UTC(2026, 10, 27),
  corte: Date.UTC(2026, 10, 28), // ninguna resolución puede quedar en el futuro
  proporcionAbiertos: 0.3,
  usuarios: 10, // ids 1 a 10 de 02_seed_catalogos.sql
};

const generador = new GeneradorIncidentes(new Azar(SEMILLA), {
  ...CONFIGURACION,
  categorias: CATEGORIAS,
  prioridades: PRIORIDADES,
  lugares: LUGARES,
  contextos: CONTEXTOS,
});
const incidentes = generador.generar();

writeFileSync(
  new URL('../04_seed_incidentes.sql', import.meta.url),
  new EscritorSql(SEMILLA).escribir(incidentes),
);
process.stdout.write(`04_seed_incidentes.sql: ${incidentes.length} incidentes\n`);
