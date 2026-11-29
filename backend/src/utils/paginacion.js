// [Evelyn · T14 · Paginación segura (page >= 1, limit entre 1 y 100)]
export function parsearPaginacion(query = {}) {
  const pageRaw = query.page !== undefined ? Number(query.page) : 1;
  const limitRaw = query.limit !== undefined ? Number(query.limit) : 20;

  const page = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;
  const limit =
    Number.isInteger(limitRaw) && limitRaw >= 1 ? Math.min(limitRaw, 100) : 20;
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

export function construirMetaPaginacion(page, limit, total) {
  const totalNum = Number(total) || 0;
  return {
    page,
    limit,
    total: totalNum,
    totalPages: totalNum === 0 ? 0 : Math.ceil(totalNum / limit),
  };
}
