// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
import { analiticaModel as defaultAnaliticaModel } from '../models/analitica.model.js';
import { parseFiltros } from '../utils/filtros.js';

export class AnaliticaService extends BaseService {
  constructor(analiticaModel = defaultAnaliticaModel) {
    super();
    this.analiticaModel = analiticaModel;
  }

  async porPeriodo(query) {
    const filtros = parseFiltros(query);
    return this.analiticaModel.porPeriodo(filtros);
  }

  async porCategoria(query) {
    const filtros = parseFiltros(query);
    return this.analiticaModel.porCategoria(filtros);
  }

  async tasaResolucion(query) {
    const filtros = parseFiltros(query);
    return this.analiticaModel.tasaResolucion(filtros);
  }

  async porPrioridad(query) {
    const filtros = parseFiltros(query);
    return this.analiticaModel.porPrioridad(filtros);
  }

  async resumen(query) {
    const filtros = parseFiltros(query);

    const [tasa, categorias, promedioHoras] = await Promise.all([
      this.analiticaModel.tasaResolucion(filtros),
      this.analiticaModel.porCategoria(filtros),
      this.analiticaModel.promedioHorasResolucion(filtros),
    ]);

    const principal = categorias[0] || null;

    return {
      total: tasa.total,
      resueltos: tasa.resueltos,
      tasa_resolucion_pct: tasa.tasa_resolucion_pct,
      promedio_horas: promedioHoras,
      categoria_top: principal
        ? {
            nombre: principal.categoria,
            total: principal.frecuencia,
            porcentaje: principal.porcentaje,
          }
        : null,
    };
  }
}

export const analiticaService = new AnaliticaService();
export default AnaliticaService;
