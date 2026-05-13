import { User, UserRole } from "@/models/User"
import { AppLogger } from "@/core/logging/logger"
import { paginateMongoose } from "@/utils/paginationMongoose"
import bcrypt from "bcrypt"
import { toPublicUser } from "@/utils/userSerializer"
import {
  PaginationResult,
  UserPublic,
  InterestGroup,
} from "@workspace/contracts"

export class AdminService {
  private logger = new AppLogger("AdminService")

  constructor() {}

  public async getAllUsers(
    page = 1,
    limit = 10
  ): Promise<PaginationResult<UserPublic>> {
    const result = await paginateMongoose(
      User,
      { isDeleted: false },
      page,
      limit
    )

    return {
      ...result,
      data: result.data.map((user) => toPublicUser(user)),
    }
  }

  public async getUserById(id: string) {
    const user = await User.findById(id).select("-password").lean()
    return user ? toPublicUser(user) : null
  }

  public async createUser(
    email: string,
    firstName: string,
    lastName: string,
    password: string,
    role: UserRole = UserRole.user,
    interests: string[] = []
  ) {
    const hashed = await bcrypt.hash(password, 12)
    const user = await User.create({
      email,
      firstName,
      lastName,
      password: hashed,
      role,
      interests,
    })
    return toPublicUser(user)
  }

  public async updateUser(id: string, updates: any) {
    const user = await User.findByIdAndUpdate(id, updates, { new: true })
      .select("-password")
      .lean()

    return user ? toPublicUser(user) : null
  }

  public async deleteUser(id: string) {
    return User.findByIdAndUpdate(id, { isDeleted: true }, { new: true })
  }
}
