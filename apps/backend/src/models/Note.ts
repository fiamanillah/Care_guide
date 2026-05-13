import mongoose, { Schema, Document } from "mongoose"
import { NoteRecord } from "@workspace/contracts"

export interface INote extends Document, Omit<NoteRecord<Date>, "owner"> {
  owner: mongoose.Types.ObjectId
}

const NoteSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    owner: {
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

// Index to support listing notes for a user with recent-first sorting
NoteSchema.index({ owner: 1, createdAt: -1 })
NoteSchema.index({ isDeleted: 1, createdAt: -1 })

NoteSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret: Record<string, any>) => {
    ret.id = ret._id?.toString()
    delete ret._id
    delete ret.__v
    return ret
  },
})

export const Note = mongoose.model<INote>("Note", NoteSchema)
