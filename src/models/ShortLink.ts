import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IShortLink extends Document {
  originalUrl: string;
  shortCode: string;
  title?: string;
  description?: string;
  clicks: number;
  lastClickedAt?: Date;
  expiresAt?: Date;
  createdBy?: string;
  isActive: boolean;
  deleteState: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ShortLinkSchema = new Schema<IShortLink>(
  {
    originalUrl: { type: String, required: true, trim: true, index: true },
    shortCode: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    clicks: { type: Number, default: 0 },
    lastClickedAt: { type: Date },
    expiresAt: { type: Date },
    createdBy: { type: String, default: 'admin' },
    isActive: { type: Boolean, default: true },
    deleteState: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Helpful index to quickly check if a URL is already shortened
ShortLinkSchema.index({ originalUrl: 1, deleteState: 1 });

export const ShortLink: Model<IShortLink> =
  mongoose.models.ShortLink || mongoose.model<IShortLink>('ShortLink', ShortLinkSchema);

export default ShortLink;
