import { HttpError } from "../utils/httpError.js";

export const validate = schema => (req, res, next) => {
  const parsed = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query
  });
  if (!parsed.success) {
    return next(new HttpError(400, "Données invalides.", parsed.error.issues.map(issue => ({
      path: issue.path.join("."),
      message: issue.message
    }))));
  }
  req.validated = parsed.data;
  next();
};
