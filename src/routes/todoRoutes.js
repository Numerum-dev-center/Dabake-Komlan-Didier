import { Router } from "express";
import { listTodos, createTodo, updateTodo, deleteTodo } from "../controllers/todoController.js";
import { validate } from "../middleware/validate.js";
import { todoSchema } from "../validators/schemas.js";

const router = Router();
router.get("/", listTodos);
router.post("/", validate(todoSchema), createTodo);
router.patch("/:id", validate(todoSchema), updateTodo);
router.delete("/:id", deleteTodo);
export default router;
