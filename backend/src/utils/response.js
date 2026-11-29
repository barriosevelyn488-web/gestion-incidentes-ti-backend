// [Evelyn · T09 · Sobre único de respuesta exitosa { ok: true, data, meta }]
export function responderOk(res, data, meta = undefined, status = 200) {
  const cuerpo = { ok: true, data };
  if (meta !== undefined) {
    cuerpo.meta = meta;
  }
  return res.status(status).json(cuerpo);
}

// Alias corto para compatibilidad con controladores de Evelyn y Majo
export const ok = responderOk;
