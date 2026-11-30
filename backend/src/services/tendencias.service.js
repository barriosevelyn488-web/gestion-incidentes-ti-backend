// [Majo · T31 · Ind 3, 5 y 6: da a las filas la forma del contrato]
import { BaseService } from './base.service.js';
import { tendenciasModel as modeloTendencias } from '../models/tendencias.model.js';

export class TendenciasService extends BaseService {
  constructor(tendenciasModel = modeloTendencias) {
    super();
    this.tendenciasModel = tendenciasModel;
  }

  async tendencia(filtros4, granularidad = 'semana') {
    const filas = await this.tendenciasModel.tendencia(filtros4, granularidad);
    return filas.map((f) => ({
      periodo: f.periodo,
      inicio: f.inicio,
      total: Number(f.total),
      // La primera fila no tiene periodo anterior: se conserva null, no 0.
      variacion: f.variacion === null ? null : Number(f.variacion),
    }));
  }

  async tiempoResolucion(filtros4) {
    const filas = await this.tendenciasModel.tiempoResolucion(filtros4);
    return filas.map((f) => ({
      categoria: f.categoria,
      resueltos: Number(f.resueltos),
      promedio_horas: Number(f.promedio_horas),
      min_horas: Number(f.min_horas),
      max_horas: Number(f.max_horas),
    }));
  }

  async categoriaRecurrente(filtros4) {
    const filas = await this.tendenciasModel.categoriaRecurrente(filtros4);
    return {
      // Las filas vienen ordenadas: la primera es de la categoría más recurrente.
      top: filas[0] ? this.aTop(filas[0]) : null,
      problemas: filas.map((f) => this.aProblema(f)),
    };
  }

  aTop(fila) {
    return {
      categoria: fila.categoria,
      total: Number(fila.total_categoria),
      porcentaje: Number(fila.porcentaje_categoria),
    };
  }

  aProblema(fila) {
    return {
      categoria: fila.categoria,
      problema: fila.problema,
      ocurrencias: Number(fila.ocurrencias),
      porcentaje_en_categoria: Number(fila.porcentaje_en_categoria),
    };
  }
}

export const tendenciasService = new TendenciasService();
export default TendenciasService;
