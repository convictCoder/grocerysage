import { model, models, Schema } from "mongoose";

export interface MembershipRecord {
  storeName: string;
  memberName: string;
  membershipNumber: string;
  expirationDate?: string;
  notes?: string;
}

const membershipSchema = new Schema<MembershipRecord>(
  {
    storeName: { type: String, required: true, trim: true, maxlength: 80 },
    memberName: { type: String, required: true, trim: true, maxlength: 100 },
    membershipNumber: { type: String, required: true, trim: true, maxlength: 100 },
    expirationDate: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const Membership = models.Membership ?? model<MembershipRecord>("Membership", membershipSchema);
