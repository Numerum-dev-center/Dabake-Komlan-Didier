export function errorHandler(err, req, res, next) {
  const status = err.status || (err.name === "ValidationError" || err.name === "CastError" ? 400 : 500);
  if (status >= 500) console.error(err);
  const body = { error: status >= 500 ? "Erreur interne du serveur." : err.message };
  if (err.details) body.details = err.details;
  if (process.env.NODE_ENV === "development" && status >= 500) body.requestId = req.headers["x-request-id"] || null;
  res.status(status).json(body);
}
