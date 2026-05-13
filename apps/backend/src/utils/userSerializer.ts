import { UserPublic } from "@workspace/contracts"

export function toPublicUser(user: any): UserPublic {
  if (!user) return user

  const source = typeof user.toObject === "function" ? user.toObject() : user
  const { password, _id, __v, ...rest } = source

  return {
    ...rest,
    id: rest.id ?? _id?.toString?.() ?? String(_id),
  }
}
