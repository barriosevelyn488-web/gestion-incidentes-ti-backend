// Crea los incidentes y decide cuáles quedan sin resolver. No sabe nada de SQL ni de archivos.
const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;

export class GeneradorIncidentes {
  constructor(azar, opciones) {
    this.azar = azar;
    this.opciones = opciones;
    this.diasHabiles = this.listarDiasHabiles();
  }

  generar() {
    const incidentes = this.opciones.categorias
      .flatMap((categoria) =>
        Array.from({ length: categoria.cantidad }, () => this.crearIncidente(categoria)),
      )
      .sort((a, b) => a.creado - b.creado);
    this.asignarEstados(incidentes);
    return incidentes;
  }

  // De lunes a sábado.
  listarDiasHabiles() {
    const dias = [];
    for (let dia = this.opciones.inicio; dia <= this.opciones.fin; dia += DIA) {
      if (new Date(dia).getUTCDay() !== 0) dias.push(dia);
    }
    return dias;
  }

  // Fecha entre las 07:00 y las 18:59.
  fechaCreacion() {
    return this.azar.elegir(this.diasHabiles) + this.azar.entero(7 * 60, 19 * 60 - 1) * MINUTO;
  }

  // El orden de las llamadas al azar importa: cambiarlo cambia la semilla generada.
  crearIncidente(categoria) {
    const { prioridades, lugares, contextos } = this.opciones;
    // Las primeras plantillas pesan más: así aparecen los "problemas frecuentes".
    const pesos = categoria.titulos.map((_, i) => 1 / (i + 1));
    const titulo = categoria.titulos[this.azar.indicePonderado(pesos)];
    const prioridad = prioridades[this.azar.indicePonderado(prioridades.map((p) => p.peso))];
    const creado = this.fechaCreacion();
    const [min, max] = prioridad.horas;
    const duracion = this.azar.entero(min * 60, max * 60) * MINUTO;
    return {
      titulo,
      descripcion: `${titulo} ${this.azar.elegir(lugares)}. ${this.azar.elegir(contextos)}`,
      categoriaId: categoria.id,
      prioridad: prioridad.nombre,
      creado,
      resuelto: creado + duracion,
      usuarioId: this.azar.entero(1, this.opciones.usuarios),
    };
  }

  // Quedan abiertos: los que no alcanzaban a resolverse antes del corte y, hasta
  // completar el cupo, otros elegidos con más probabilidad cuanto más recientes.
  elegirAbiertos(incidentes) {
    const { inicio, fin, corte, proporcionAbiertos } = this.opciones;
    const cupo = Math.round(incidentes.length * proporcionAbiertos);
    const abiertos = new Set(incidentes.filter((i) => i.resuelto > corte));
    while (abiertos.size < cupo) {
      const candidatos = incidentes.filter((i) => !abiertos.has(i));
      const pesos = candidatos.map((i) => ((i.creado - inicio) / (fin - inicio)) ** 2 + 0.1);
      abiertos.add(candidatos[this.azar.indicePonderado(pesos)]);
    }
    return abiertos;
  }

  asignarEstados(incidentes) {
    const abiertos = this.elegirAbiertos(incidentes);
    for (const incidente of incidentes) {
      if (abiertos.has(incidente)) {
        incidente.estado = this.azar.siguiente() < 0.55 ? 'Abierto' : 'En proceso';
        incidente.resuelto = null;
      } else {
        incidente.estado = this.azar.siguiente() < 0.6 ? 'Cerrado' : 'Resuelto';
      }
    }
  }
}
