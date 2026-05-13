import mongoose, { Schema, Document } from "mongoose"
import { PostRecord } from "@workspace/contracts"

export interface IPost extends Document, Omit<PostRecord<Date>, "author"> {
  author: mongoose.Types.ObjectId
}

const PostSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tags: { type: [String], default: [] },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
)

// Index to support listing posts by author with recent-first sorting
PostSchema.index({ author: 1, createdAt: -1 })
PostSchema.index({ isDeleted: 1, createdAt: -1 })

PostSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret: Record<string, any>) => {
    ret.id = ret._id?.toString()
    delete ret._id
    delete ret.__v
    return ret
  },
})

export const Post = mongoose.model<IPost>("Post", PostSchema)
