// [Evelyn · T30 · Validador común de filtros de analítica (reutilizable también por tendencias de Majo)]
import { parseFiltros } from '../utils/filtros.js';

export function validarFiltrosAnalitica(req, _res, next) {
  try {
    req.filtrosAnalitica = parseFiltros(req.query);
    return next();
  } catch (error) {
    return next(error);
  }
}
