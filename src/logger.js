// Patrón Singleton: una única instancia de logger compartida por todo el servicio.
class Logger {
  static #instancia;
  static obtener() {
    return (Logger.#instancia ??= new Logger());
  }
  #escribir(nivel, mensaje, extra) {
    const linea = `${new Date().toISOString()} [${nivel}] ${mensaje}`;
    const salida = nivel === 'ERROR' ? console.error : console.log;
    if (extra !== undefined) salida(linea, extra); else salida(linea);
  }
  info(m, e) { this.#escribir('INFO', m, e); }
  warn(m, e) { this.#escribir('WARN', m, e); }
  error(m, e) { this.#escribir('ERROR', m, e); }
}
export const logger = Logger.obtener();
