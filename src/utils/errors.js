export class AppError extends Error {
  constructor(message, fields) {
    super(message);
    this.name = 'AppError';
    this.isAppError = true; // chequeo robusto sin depender de instanceof
    this.fields = fields || null;
  }
}

export const toMessage = (e, fallback = 'Ocurrió un error inesperado. Intenta de nuevo.') =>
  e && e.isAppError ? e.message : fallback;
