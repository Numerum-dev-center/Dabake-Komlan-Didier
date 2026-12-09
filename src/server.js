import "dotenv/config";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";

const port = Number(process.env.PORT) || 3000;

try {
  await connectDatabase();
  createApp().listen(port, () => console.log(`NDC API disponible sur http://localhost:${port}`));
} catch (error) {
  console.error("Impossible de démarrer NDC :", error.message);
  process.exit(1);
}
