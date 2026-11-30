// Autora: Evelyn Barrios
import { AppError } from '../utils/AppError.js';

export class BaseService {
  crearError(status, code, message, details = undefined) {
    return new AppError(status, code, message, details);
  }
}
