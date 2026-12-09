import dotenv from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./app";

dotenv.config();

async function startServer() {
  const { MONGODB_URI, PORT = "4000" } = process.env;
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is required. Copy backend/.env.example to backend/.env and configure Atlas.");
  }

  await mongoose.connect(MONGODB_URI);
  const port = Number(PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }

  createApp().listen(port, () => {
    console.log(`GrocerySage API listening on http://localhost:${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Could not start GrocerySage API:", error);
  process.exitCode = 1;
});
