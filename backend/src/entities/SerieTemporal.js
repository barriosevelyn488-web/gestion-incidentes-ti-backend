// [Majo · T31 · Ind 3: serie sin huecos]
// El SQL solo devuelve periodos con incidentes. Aquí se añaden en 0 los que faltan,
// para que la variación compare periodos consecutivos y la línea no los salte.
const DIA = 24 * 60 * 60 * 1000;

const aFecha = (texto) => new Date(`${texto}T00:00:00Z`);
const aTexto = (fecha) => fecha.toISOString().slice(0, 10);
const lunes = (fecha) => new Date(fecha.getTime() - ((fecha.getUTCDay() + 6) % 7) * DIA);

// Semana ISO (la misma que YEARWEEK modo 3): la define el jueves.
function semanaIso(fecha) {
  const jueves = new Date(lunes(fecha).getTime() + 3 * DIA);
  const anio = jueves.getUTCFullYear();
  const numero = Math.floor((jueves.getTime() - Date.UTC(anio, 0, 1)) / (7 * DIA)) + 1;
  return `${anio}-W${String(numero).padStart(2, '0')}`;
}

// Una entrada por granularidad: de dónde se empieza, cuánto se avanza y cómo se nombra.
const PASOS = {
  semana: { base: lunes, avance: 7 * DIA, nombre: semanaIso },
  dia: { base: (fecha) => fecha, avance: DIA, nombre: aTexto },
};

export class SerieTemporal {
  constructor(granularidad) {
    this.paso = PASOS[granularidad];
  }

  // filas: [{ periodo, inicio: 'AAAA-MM-DD', total }] en orden ascendente.
  completar(filas) {
    const serie = [];
    for (const fila of filas) {
      if (serie.length > 0) serie.push(...this.huecos(serie.at(-1), fila));
      serie.push(fila);
    }
    return serie.map((fila, i) => ({
      periodo: fila.periodo,
      inicio: fila.inicio,
      total: fila.total,
      // La primera fila no tiene periodo anterior: se conserva null, no 0.
      variacion: i === 0 ? null : fila.total - serie[i - 1].total,
    }));
  }

  huecos(anterior, siguiente) {
    const { base, avance, nombre } = this.paso;
    const hasta = base(aFecha(siguiente.inicio)).getTime();
    const vacios = [];
    for (let t = base(aFecha(anterior.inicio)).getTime() + avance; t < hasta; t += avance) {
      const fecha = new Date(t);
      vacios.push({ periodo: nombre(fecha), inicio: aTexto(fecha), total: 0 });
    }
    return vacios;
  }
}
