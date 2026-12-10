import { Router } from "express";
import { createProduct, listProducts, getProduct, updateProduct, deleteProduct } from "../controllers/productController.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { productCreateSchema, productUpdateSchema, idParamSchema, productListSchema } from "../validators/schemas.js";

const router = Router();
router.get("/", validate(productListSchema), listProducts);
router.get("/:id", validate(idParamSchema), getProduct);
router.post("/", authenticate, requireRole("admin"), validate(productCreateSchema), createProduct);
router.patch("/:id", authenticate, requireRole("admin"), validate(productUpdateSchema), updateProduct);
router.delete("/:id", authenticate, requireRole("admin"), validate(idParamSchema), deleteProduct);
export default router;
