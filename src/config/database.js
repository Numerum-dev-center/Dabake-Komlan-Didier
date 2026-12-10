import mongoose from "mongoose";

export async function connectDatabase(uri = process.env.MONGO_URI) {
  if (!uri) throw new Error("MONGO_URI est obligatoire.");
  await mongoose.connect(uri);
  console.log("MongoDB connecté.");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
