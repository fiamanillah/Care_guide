import { Request, Response } from "express"
import { BaseController } from "@/core/BaseController"
import { AdminService } from "./admin.service"
import { AppLogger } from "@/core/logging/logger"
import { NotFoundError } from "@/core/errors/AppError"

export class AdminController extends BaseController {
  private logger = new AppLogger("AdminController")

  constructor(private readonly adminService: AdminService) {
    super()
  }

  public async listUsers(req: Request, res: Response) {
    const { page, limit } = this.extractPaginationParams(req)
    const result = await this.adminService.getAllUsers(page, limit)

    const totalPages = Math.ceil(result.total / result.limit)
    const hasNext = result.page < totalPages
    const hasPrevious = result.page > 1

    return this.sendPaginatedResponse(
      req,
      res,
      {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages,
        hasNext,
        hasPrevious,
      },
      "Users list",
      result.data as any[]
    )
  }

  public async getUser(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const user = await this.adminService.getUserById(id)
    if (!user) throw new NotFoundError("User")

    return this.sendResponse(req, res, "User retrieved", undefined, user)
  }

  public async createUser(req: Request, res: Response) {
    const { email, firstName, lastName, password, role, interests } =
      req.validatedBody
    const user = await this.adminService.createUser(
      email,
      firstName,
      lastName,
      password,
      role,
      interests || []
    )
    return this.sendCreatedResponse(req, res, user, "User created")
  }

  public async updateUser(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const user = await this.adminService.getUserById(id)
    if (!user) throw new NotFoundError("User")

    const updated = await this.adminService.updateUser(id, req.validatedBody)
    return this.sendResponse(req, res, "User updated", undefined, updated)
  }

  public async deleteUser(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const user = await this.adminService.getUserById(id)
    if (!user) throw new NotFoundError("User")

    await this.adminService.deleteUser(id)
    return this.sendNoContentResponse(res)
  }
}
