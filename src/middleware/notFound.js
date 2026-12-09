import { HttpError } from "../utils/httpError.js";
export const notFound = (req, res, next) =>
  next(new HttpError(404, `Route introuvable : ${req.method} ${req.originalUrl}`));
