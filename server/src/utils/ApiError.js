export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export const badRequest = (message = 'Requete invalide', errors) => new ApiError(400, message, errors);
export const unauthorized = (message = 'Non autorise') => new ApiError(401, message);
export const forbidden = (message = 'Acces refuse') => new ApiError(403, message);
export const notFound = (message = 'Introuvable') => new ApiError(404, message);
export const conflict = (message = 'Conflit') => new ApiError(409, message);