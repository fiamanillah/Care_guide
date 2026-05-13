import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { AuthenticationError, AuthorizationError } from "@/core/errors/AppError"
import config from "@/core/config"

// Middleware to verify JWT and attach user info to req.user
export function authenticateJWT(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const authHeader =
    req.headers["authorization"] || req.headers["Authorization"]
  const token =
    typeof authHeader === "string" && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null

  if (!token) {
    return next(new AuthenticationError("Missing authentication token"))
  }

  try {
    const secret = config.security.jwt.secret
    if (!secret) throw new Error("JWT secret not configured")

    const payload = jwt.verify(token, secret) as any

    // Attach minimal user info to request for downstream handlers
    req.user = {
      id: payload.sub || payload.id || payload.userId,
      role: payload.role,
      email: payload.email,
    }

    return next()
  } catch (err) {
    return next(new AuthenticationError("Invalid or expired token"))
  }
}

// Middleware to authorize based on user roles
export function authorize(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AuthenticationError("User not authenticated"))
    }

    if (!req.user.role || !roles.includes(req.user.role)) {
      return next(
        new AuthorizationError(`User role ${req.user.role || "unknown"} is not authorized`)
      )
    }

    return next()
  }
}
