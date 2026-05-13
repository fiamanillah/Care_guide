// src/Modules/Auth/AuthServices.ts
import { AppLogger } from "@/core/logging/logger"
import { ConflictError, AuthenticationError } from "@/core/errors/AppError"
import { User } from "@/models/User"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import config from "@/core/config"
import { toPublicUser } from "@/utils/userSerializer"

export class AuthServices {
  // 1. Initialize the contextual logger for this specific service
  private logger = new AppLogger("AuthServices")

  constructor() {}

  /**
   * Example Use Case: Register a new user
   */
  public async register(
    email: string,
    firstName: string,
    lastName: string,
    password: string,
    interests: string[] = []
  ) {
    this.logger.info("Attempting to register user", { email })

    // 3. Business Logic & Database Interaction
    const existingUser = await User.findOne({ email })

    if (existingUser) {
      this.logger.warn("Registration failed: User already exists", { email })
      // Throw your custom AppError. The global error handler will catch this!
      throw new ConflictError("A user with this email already exists")
    }

    const saltRounds = 12
    const hashed = await bcrypt.hash(password, saltRounds)

    const newUser = await User.create({
      email,
      firstName,
      lastName,
      password: hashed,
      interests,
    })

    this.logger.info("User registered successfully", { userId: newUser.id })

    const jwtSecret = config.security.jwt.secret
    if (!jwtSecret) throw new Error("JWT secret not configured")

    const payload = {
      sub: newUser.id,
      role: newUser.role,
      email: newUser.email,
    }

    const token = jwt.sign(payload, jwtSecret as string, {
      expiresIn: config.security.jwt.expiresIn as any,
      issuer: config.security.jwt.issuer as any,
    })

    return { token, user: toPublicUser(newUser) }
  }

  public async login(email: string, password: string) {
    this.logger.info("Attempting login", { email })

    const user = await User.findOne({ email }).lean()
    if (!user) {
      throw new AuthenticationError("Invalid credentials")
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      throw new AuthenticationError("Invalid credentials")
    }

    const jwtSecret = config.security.jwt.secret
    if (!jwtSecret) throw new Error("JWT secret not configured")

    const payload = {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    }

    const token = jwt.sign(payload, jwtSecret as string, {
      expiresIn: config.security.jwt.expiresIn as any,
      issuer: config.security.jwt.issuer as any,
    })

    return { token, user: toPublicUser(user) }
  }
}
