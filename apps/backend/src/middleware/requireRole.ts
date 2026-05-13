import { Request, Response, NextFunction } from "express"
import { AuthorizationError } from "@/core/errors/AppError"

export function requireRole(role: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user
    if (!user) {
      return next(new AuthorizationError("Authentication required"))
    }

    if (user.role !== role && user.role !== "admin") {
      return next(new AuthorizationError("Insufficient permissions"))
    }

    return next()
  }
}
