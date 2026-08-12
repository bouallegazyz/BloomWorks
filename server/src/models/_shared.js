import { Schema } from 'mongoose';

export const mediaRefSchema = new Schema(
  {
    key: { type: String },
    url: { type: String, required: true },
    name: { type: String },
    mime: { type: String },
    size: { type: Number },
    caption: { type: String, default: '' },
  },
  { _id: false },
);