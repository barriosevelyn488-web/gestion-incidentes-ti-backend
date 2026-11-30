// Autora: Evelyn Barrios
export function responderOk(res, data, meta = undefined, status = 200) {
  const cuerpo = { ok: true, data };
  if (meta !== undefined) {
    cuerpo.meta = meta;
  }
  return res.status(status).json(cuerpo);
}

export const ok = responderOk;
