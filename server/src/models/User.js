import { Schema, model } from 'mongoose';
import { ROLES } from '../types/index.js';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, default: 'designer' },
    title: { type: String, default: '' },
    avatar: { type: String, default: '' },
    active: { type: Boolean, default: true },
    refreshToken: { type: String },
    refreshTokenExpiresAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

userSchema.index({ role: 1 });
userSchema.index({ active: 1 });

export const User = model('User', userSchema);