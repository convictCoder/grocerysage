import { model, models, Schema } from "mongoose";

export interface ShoppingItemRecord {
  name: string;
  quantity: number;
  store?: string;
  checked: boolean;
}

const shoppingItemSchema = new Schema<ShoppingItemRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: { type: Number, required: true, min: 1, max: 99, default: 1 },
    store: { type: String, trim: true, maxlength: 80, default: "" },
    checked: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ShoppingItem = models.ShoppingItem ?? model<ShoppingItemRecord>("ShoppingItem", shoppingItemSchema);
