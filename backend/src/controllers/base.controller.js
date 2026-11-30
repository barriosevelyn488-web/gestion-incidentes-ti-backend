// Autora: Evelyn Barrios
export class BaseController {
  sendSuccess(res, data, meta = undefined, statusCode = 200) {
    const cuerpo = { ok: true, data };
    if (meta !== undefined) {
      cuerpo.meta = meta;
    }
    return res.status(statusCode).json(cuerpo);
  }

  sendCreated(res, data, meta = undefined) {
    return this.sendSuccess(res, data, meta, 201);
  }

  handleError(next, error) {
    next(error);
  }
}
