import { randomUUID } from "node:crypto";
import { HttpError } from "../utils/httpError.js";

// Mini-API ToDo initiale du jour 05 : stockage en mémoire, réinitialisé au redémarrage.
const todos = [];
export const listTodos = (req, res) => res.json({ data: todos });
export const createTodo = (req, res) => {
  const todo = { id: randomUUID(), title: req.validated.body.title, completed: req.validated.body.completed ?? false, createdAt: new Date().toISOString() };
  todos.push(todo);
  res.status(201).json({ data: todo });
};
export const updateTodo = (req, res, next) => {
  const todo = todos.find(item => item.id === req.params.id);
  if (!todo) return next(new HttpError(404, "Tâche introuvable."));
  Object.assign(todo, req.validated.body);
  res.json({ data: todo });
};
export const deleteTodo = (req, res, next) => {
  const index = todos.findIndex(item => item.id === req.params.id);
  if (index === -1) return next(new HttpError(404, "Tâche introuvable."));
  todos.splice(index, 1);
  res.status(204).end();
};
