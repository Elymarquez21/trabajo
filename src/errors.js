// Formato único de error en los tres servicios: { "error": "mensaje", "detalles": [] }
export class AppError extends Error {
  constructor(status, message, detalles = []) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}
