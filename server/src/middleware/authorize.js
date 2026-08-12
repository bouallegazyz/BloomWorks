import { forbidden } from '../utils/ApiError.js';

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(forbidden('Authentification requise'));
      return;
    }
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      next(forbidden(`Role requis : ${roles.join(' ou ')}`));
      return;
    }
    next();
  };
}