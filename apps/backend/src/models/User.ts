import mongoose, { Schema, Document } from "mongoose"
import { AccountStatus, UserRecord, UserRole } from "@workspace/contracts"

export { AccountStatus, UserRole } from "@workspace/contracts"

export interface IUser extends Document, UserRecord<Date> {}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    username: { type: String, unique: true, sparse: true, index: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    displayName: { type: String },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.user,
    },
    status: {
      type: String,
      enum: Object.values(AccountStatus),
      default: AccountStatus.pending_verification,
    },
    password: { type: String, required: true },
    emailVerifiedAt: { type: Date },
    bio: { type: String },
    interests: { type: [String], default: [], index: true },
    avatarUrl: { type: String },
    isDeleted: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
  }
)

// Index for listing all users (admin view) sorted by most recent
UserSchema.index({ isDeleted: 1, createdAt: -1 })

// Ensure virtuals are serialized
UserSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret: Record<string, any>) => {
    ret.id = ret._id?.toString()
    delete ret._id
    delete ret.__v
    return ret
  },
})

export const User = mongoose.model<IUser>("User", UserSchema)
