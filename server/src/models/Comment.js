import { Schema, model } from 'mongoose';

const commentSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    design: { type: Schema.Types.ObjectId, ref: 'Design', index: true },
    version: { type: Schema.Types.ObjectId, ref: 'DesignVersion', index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true },
);

commentSchema.index({ design: 1, createdAt: 1 });
commentSchema.index({ project: 1, createdAt: 1 });

export const Comment = model('Comment', commentSchema);