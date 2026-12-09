import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  active: { type: Boolean, default: true }
}, { timestamps: true });

productSchema.index({ name: "text", sku: "text" });
productSchema.index({ price: 1, createdAt: -1 });

export default mongoose.model("Product", productSchema);
