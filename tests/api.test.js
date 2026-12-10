import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import User from "../src/models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = createApp();
let adminToken;
let userToken;

beforeAll(async () => {
  const passwordHash = await bcrypt.hash("Password123!", 4);
  const admin = await User.create({ name: "Admin NDC", email: "admin@ndc.test", passwordHash, role: "admin" });
  const user = await User.create({ name: "User NDC", email: "user@ndc.test", passwordHash, role: "user" });
  adminToken = jwt.sign({ sub: admin.id }, process.env.JWT_SECRET);
  userToken = jwt.sign({ sub: user.id }, process.env.JWT_SECRET);
});

describe("NDC API", () => {
  it("répond au contrôle de santé", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("rejette une création de produit non authentifiée (401)", async () => {
    const res = await request(app).post("/api/products").send({ name: "Clavier", sku: "CLAV-01", price: 9000, stock: 5 });
    expect(res.status).toBe(401);
  });

  it("refuse à un utilisateur standard la création d'un produit (403)", async () => {
    const res = await request(app).post("/api/products")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Clavier", sku: "CLAV-01", price: 9000, stock: 5 });
    expect(res.status).toBe(403);
  });

  it("valide et crée un produit (201), puis le retrouve dans le catalogue", async () => {
    const created = await request(app).post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Clavier", sku: "CLAV-01", price: 9000, stock: 8 });
    expect(created.status).toBe(201);
    const listed = await request(app).get("/api/products?search=clavier");
    expect(listed.status).toBe(200);
    expect(listed.body.data).toHaveLength(1);
    expect(listed.body.data[0].sku).toBe("CLAV-01");
  });

  it("rejette un prix négatif (400)", async () => {
    const res = await request(app).post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Clavier", sku: "CLAV-02", price: -1, stock: 5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Données invalides.");
  });

  it("retourne 404 pour un produit absent", async () => {
    const res = await request(app).get("/api/products/507f1f77bcf86cd799439011");
    expect(res.status).toBe(404);
  });

  it("crée une commande et décrémente le stock", async () => {
    const product = await request(app).post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Souris", sku: "SOUR-01", price: 5000, stock: 10 });
    const res = await request(app).post("/api/orders")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ customerName: "Amina Doe", customerEmail: "amina@example.com", items: [{ productId: product.body.data._id, quantity: 2 }] });
    expect(res.status).toBe(201);
    expect(res.body.data.total).toBe(10000);
    const updated = await request(app).get(`/api/products/${product.body.data._id}`);
    expect(updated.body.data.stock).toBe(8);
  });

  it("refuse une commande lorsque le stock est insuffisant", async () => {
    const product = await request(app).post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Écran", sku: "ECR-01", price: 70000, stock: 1 });
    const res = await request(app).post("/api/orders")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ customerName: "Amina Doe", customerEmail: "amina@example.com", items: [{ productId: product.body.data._id, quantity: 3 }] });
    expect(res.status).toBe(409);
  });

  it("gère la mini-API ToDo initiale", async () => {
    const created = await request(app).post("/api/todos").send({ title: "Préparer le rapport" });
    expect(created.status).toBe(201);
    expect(created.body.data.completed).toBe(false);
    const list = await request(app).get("/api/todos");
    expect(list.body.data).toHaveLength(1);
  });

  it("retourne 404 pour une route inconnue", async () => {
    const res = await request(app).get("/route-inconnue");
    expect(res.status).toBe(404);
  });
});
