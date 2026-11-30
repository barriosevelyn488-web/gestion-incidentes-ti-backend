// Generador pseudoaleatorio mulberry32: misma semilla, misma secuencia.
export class Azar {
  #estado;

  constructor(semilla) {
    this.#estado = semilla >>> 0;
  }

  // Número en [0, 1).
  siguiente() {
    this.#estado = (this.#estado + 0x6d2b79f5) >>> 0;
    let t = this.#estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  entero(min, max) {
    return min + Math.floor(this.siguiente() * (max - min + 1));
  }

  elegir(lista) {
    return lista[this.entero(0, lista.length - 1)];
  }

  // Elige un índice según su peso: más peso, más probabilidad.
  indicePonderado(pesos) {
    let resto = this.siguiente() * pesos.reduce((suma, peso) => suma + peso, 0);
    const indice = pesos.findIndex((peso) => (resto -= peso) < 0);
    return indice === -1 ? pesos.length - 1 : indice;
  }
}
