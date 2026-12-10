import Product from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.validated.body);
  res.status(201).json({ data: product });
});

export const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, search, minPrice, maxPrice } = req.validated.query;
  const filter = { active: true };
  if (search) filter.$or = [
    { name: { $regex: search, $options: "i" } },
    { sku: { $regex: search, $options: "i" } }
  ];
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  const [data, total] = await Promise.all([
    Product.find(filter).select("name sku description price stock active createdAt")
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter)
  ]);
  res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.validated.params.id);
  if (!product || !product.active) throw new HttpError(404, "Produit introuvable.");
  res.json({ data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.validated.params.id, req.validated.body, { new: true, runValidators: true }
  );
  if (!product) throw new HttpError(404, "Produit introuvable.");
  res.json({ data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.validated.params.id, { active: false }, { new: true });
  if (!product) throw new HttpError(404, "Produit introuvable.");
  res.status(204).end();
});
