import { Router } from "express";
import mongoose from "mongoose";
import { asyncHandler } from "../lib/async-handler";
import { ShoppingItem } from "../models/shopping-item";

export const shoppingListRouter = Router();

shoppingListRouter.get("/", asyncHandler(async (_request, response) => {
  const items = await ShoppingItem.find().sort({ createdAt: -1 }).lean();
  response.json(items);
}));

shoppingListRouter.post("/", asyncHandler(async (request, response) => {
  const { name, quantity = 1, store = "" } = request.body ?? {};
  if (
    typeof name !== "string" || !name.trim() ||
    !Number.isInteger(quantity) || quantity < 1 || quantity > 99 ||
    typeof store !== "string"
  ) {
    response.status(400).json({ error: "Enter an item name, a quantity from 1 to 99, and a valid store." });
    return;
  }

  const item = await ShoppingItem.create({ name, quantity, store });
  response.status(201).json(item);
}));

shoppingListRouter.patch("/:id", asyncHandler(async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    response.status(400).json({ error: "Invalid shopping item ID." });
    return;
  }

  const { quantity, store, checked } = request.body ?? {};
  const update: Record<string, string | number | boolean> = {};
  if (quantity !== undefined) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      response.status(400).json({ error: "Quantity must be a whole number from 1 to 99." });
      return;
    }
    update.quantity = quantity;
  }
  if (store !== undefined) {
    if (typeof store !== "string") {
      response.status(400).json({ error: "Store must be text." });
      return;
    }
    update.store = store;
  }
  if (checked !== undefined) {
    if (typeof checked !== "boolean") {
      response.status(400).json({ error: "Checked must be true or false." });
      return;
    }
    update.checked = checked;
  }
  if (Object.keys(update).length === 0) {
    response.status(400).json({ error: "Provide at least one field to update." });
    return;
  }

  const item = await ShoppingItem.findByIdAndUpdate(id, update, { new: true, runValidators: true });
  if (!item) {
    response.status(404).json({ error: "Shopping item not found." });
    return;
  }
  response.json(item);
}));

shoppingListRouter.delete("/:id", asyncHandler(async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    response.status(400).json({ error: "Invalid shopping item ID." });
    return;
  }

  const item = await ShoppingItem.findByIdAndDelete(id);
  if (!item) {
    response.status(404).json({ error: "Shopping item not found." });
    return;
  }
  response.json({ message: "Shopping item removed." });
}));
