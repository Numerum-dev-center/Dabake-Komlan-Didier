import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Identifiant invalide.");
const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional()
}).refine(v => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
  message: "minPrice doit être inférieur ou égal à maxPrice."
});

export const registerSchema = z.object({ body: z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(100)
}) });
export const loginSchema = z.object({ body: z.object({
  email: z.string().trim().email(),
  password: z.string().min(8)
}) });
export const productCreateSchema = z.object({ body: z.object({
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(2).max(40),
  description: z.string().trim().max(1000).optional(),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative()
}) });
export const productUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    sku: z.string().trim().min(2).max(40).optional(),
    description: z.string().trim().max(1000).optional(),
    price: z.number().nonnegative().optional(),
    stock: z.number().int().nonnegative().optional(),
    active: z.boolean().optional()
  }).refine(v => Object.keys(v).length > 0, { message: "Au moins un champ est requis." })
});
export const idParamSchema = z.object({ params: z.object({ id: objectId }) });
export const productListSchema = z.object({ query: pageQuery });
export const orderCreateSchema = z.object({ body: z.object({
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email(),
  items: z.array(z.object({
    productId: objectId,
    quantity: z.number().int().min(1).max(10000)
  })).min(1).max(50)
}) });
export const todoSchema = z.object({ body: z.object({
  title: z.string().trim().min(2).max(150),
  completed: z.boolean().optional()
}) });
