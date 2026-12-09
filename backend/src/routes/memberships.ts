import { Router } from "express";
import { asyncHandler } from "../lib/async-handler";
import { Membership } from "../models/membership";

export const membershipsRouter = Router();

membershipsRouter.get("/", asyncHandler(async (_request, response) => {
  const memberships = await Membership.find().sort({ createdAt: -1 }).lean();
  response.json(memberships);
}));

membershipsRouter.post("/", asyncHandler(async (request, response) => {
  const { storeName, memberName, membershipNumber, expirationDate, notes } = request.body ?? {};
  if (
    typeof storeName !== "string" || !storeName.trim() ||
    typeof memberName !== "string" || !memberName.trim() ||
    typeof membershipNumber !== "string" || !membershipNumber.trim() ||
    (expirationDate !== undefined && typeof expirationDate !== "string") ||
    (notes !== undefined && typeof notes !== "string")
  ) {
    response.status(400).json({ error: "Store, member name, and membership number are required." });
    return;
  }

  const membership = await Membership.create({ storeName, memberName, membershipNumber, expirationDate, notes });
  response.status(201).json(membership);
}));
