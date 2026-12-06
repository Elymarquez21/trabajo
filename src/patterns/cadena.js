// Patrón Chain of Responsibility: cada eslabón revisa UNA regla y, si la pasa, entrega el
// contexto al siguiente. El primero que falla corta la cadena lanzando su AppError.
export class Eslabon {
  #siguiente = null;

  enlazar(siguiente) {
    this.#siguiente = siguiente;
    return siguiente;
  }

  async manejar(contexto) {
    await this.verificar(contexto);
    if (this.#siguiente) await this.#siguiente.manejar(contexto);
  }

  async verificar() { /* lo redefine cada eslabón */ }
}

export function armarCadena(...eslabones) {
  eslabones.reduce((anterior, actual) => anterior.enlazar(actual));
  return eslabones[0];
}
