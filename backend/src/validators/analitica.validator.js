// Autora: Evelyn Barrios
import { parseFiltros } from '../utils/filtros.js';

export function validarFiltrosAnalitica(req, _res, next) {
  try {
    req.filtrosAnalitica = parseFiltros(req.query);
    return next();
  } catch (error) {
    return next(error);
  }
}
