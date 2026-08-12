import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Route introuvable' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message, details: err.errors });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      error: 'Validation echouee',
      details: Object.values(err.errors).map((e) => e.message),
    });
    return;
  }

  if (err?.code === 11000) {
    res.status(409).json({ error: 'Valeur deja utilisee (conflit)' });
    return;
  }

  if (err?.name === 'MulterError') {
    res.status(400).json({ error: err.message ?? "Erreur d'upload" });
    return;
  }

  console.error('[error]', err);
  const status = err?.status;
  res.status(status && status >= 400 && status < 600 ? status : 500).json({
    error: status ? err?.message : 'Erreur interne du serveur',
  });
}