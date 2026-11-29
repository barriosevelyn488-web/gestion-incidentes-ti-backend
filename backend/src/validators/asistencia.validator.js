// [Evelyn · T28 · Validación previa de la consulta RAG; bloquea solo-espacios antes de n8n]
import { body, param } from 'express-validator';

export const validarSolicitudAsistencia = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El identificador del incidente debe ser un entero positivo')
    .toInt(),
  body('pregunta')
    .optional({ values: 'null' })
    .isString()
    .withMessage('La pregunta debe ser texto')
    .custom((valor) => {
      // Si se envía el campo pregunta (p. ej. "" o "   "), no puede estar vacío (Prueba 7)
      if (String(valor).trim().length === 0) {
        throw new Error('La pregunta o descripción enviada no puede estar vacía');
      }
      return true;
    })
    .isLength({ max: 2000 })
    .withMessage('La pregunta no puede superar los 2000 caracteres'),
  body('descripcion')
    .optional({ values: 'null' })
    .isString()
    .custom((valor) => {
      if (String(valor).trim().length === 0) {
        throw new Error('La descripción no puede estar vacía');
      }
      return true;
    }),
];
