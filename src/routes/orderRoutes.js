import { Router } from "express";
import { createOrder, listOrders, getOrder } from "../controllers/orderController.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { orderCreateSchema, idParamSchema } from "../validators/schemas.js";

const router = Router();
router.use(authenticate);
router.post("/", validate(orderCreateSchema), createOrder);
router.get("/", requireRole("admin"), listOrders);
router.get("/:id", validate(idParamSchema), getOrder);
export default router;
