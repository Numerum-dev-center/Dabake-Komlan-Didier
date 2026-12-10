import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createOrder = asyncHandler(async (req, res) => {
  const { customerName, customerEmail, items } = req.validated.body;
  const productIds = items.map(item => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, active: true });
  if (products.length !== new Set(productIds).size) throw new HttpError(404, "Un ou plusieurs produits sont introuvables.");
  const byId = new Map(products.map(product => [product.id, product]));
  const lines = items.map(item => {
    const product = byId.get(item.productId);
    return { product: product.id, productName: product.name, quantity: item.quantity, unitPrice: product.price };
  });
  // Vérifier le stock agrégé si un même produit apparaît plusieurs fois.
  const quantities = new Map();
  for (const line of lines) quantities.set(line.product, (quantities.get(line.product) || 0) + line.quantity);
  for (const [id, quantity] of quantities) {
    const product = byId.get(id);
    if (product.stock < quantity) throw new HttpError(409, `Stock insuffisant pour ${product.name}.`);
  }
  for (const [id, quantity] of quantities) {
    await Product.updateOne({ _id: id, stock: { $gte: quantity } }, { $inc: { stock: -quantity } });
  }
  const total = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const order = await Order.create({ customerName, customerEmail, items: lines, total, createdBy: req.user.id });
  res.status(201).json({ data: order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate("createdBy", "name email");
  res.json({ data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.validated.params.id).populate("createdBy", "name email");
  if (!order) throw new HttpError(404, "Commande introuvable.");
  if (req.user.role !== "admin" && String(order.createdBy.id) !== req.user.id) {
    throw new HttpError(403, "Vous ne pouvez pas consulter cette commande.");
  }
  res.json({ data: order });
});
