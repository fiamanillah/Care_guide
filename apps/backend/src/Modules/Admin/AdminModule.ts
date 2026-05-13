import { BaseModule } from "@/core/BaseModule"
import { AppLogger } from "@/core/logging/logger"
import { AdminService } from "./admin.service"
import { AdminController } from "./admin.controller"
import { validateRequest } from "@/middleware/validation"
import { createUserSchema, updateUserSchema, userIdParams } from "./AdminDTO"
import { authenticateJWT } from "@/middleware/auth"
import { requireRole } from "@/middleware/requireRole"

export class AdminModule extends BaseModule {
  public name: string = "AdminModule"
  public version: string = "1.0.0"
  public basePath: string = "/admin/v1/"
  public readonly dependencies?: string[] = undefined

  private logger = new AppLogger("AdminModule")

  protected async setupUseCases(): Promise<void> {
    this.registerService("AdminService", new AdminService())
  }

  protected async setupControllers(): Promise<void> {
    const svc = this.getService<AdminService>("AdminService")
    this.registerController("AdminController", new AdminController(svc))
  }

  protected async setupRoutes(): Promise<void> {
    const controller = this.getController<any>("AdminController")

    // All routes require admin authentication
    const adminAuth = [authenticateJWT, requireRole("admin")]

    // User management
    this.router.get(
      "/users",
      ...adminAuth,
      controller.listUsers.bind(controller)
    )
    this.router.post(
      "/users",
      ...adminAuth,
      validateRequest(createUserSchema),
      controller.createUser.bind(controller)
    )
    this.router.get(
      "/users/:id",
      ...adminAuth,
      validateRequest(userIdParams),
      controller.getUser.bind(controller)
    )
    this.router.put(
      "/users/:id",
      ...adminAuth,
      validateRequest(updateUserSchema),
      controller.updateUser.bind(controller)
    )
    this.router.delete(
      "/users/:id",
      ...adminAuth,
      validateRequest(userIdParams),
      controller.deleteUser.bind(controller)
    )
  }
}
