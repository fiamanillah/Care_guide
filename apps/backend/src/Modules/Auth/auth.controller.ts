// src/Modules/Auth/AuthController.ts
import { Request, Response } from "express"
import { BaseController } from "@/core/BaseController"
import { AppLogger } from "@/core/logging/logger"
import { CreateUserDTO } from "./AuthDTO"
import { AuthServices } from "./auth.service"
import { LoginDTO } from "./AuthDTO"

export class AuthController extends BaseController {
  // Initialize the contextual logger
  private logger = new AppLogger("AuthController")

  // Inject the service via the constructor
  constructor(private readonly authService: AuthServices) {
    super()
  }

  /**
   * Endpoint: POST /auth/v1/users
   */
  public async createUser(req: Request, res: Response) {
    this.logger.info("Received request to create a new user")

    // 1. Extract the validated body (populated by your validateRequest middleware)
    const { email, firstName, lastName, password, interests } =
      req.validatedBody as any

    // 2. Pass the data to the Service Layer (Business Logic)
    const { token, user } = await this.authService.register(
      email,
      firstName,
      lastName,
      password,
      interests
    )

    // 4. Send the standardized response
    return this.sendCreatedResponse(
      req,
      res,
      { token, user },
      "User registered successfully"
    )
  }

  public async login(req: Request, res: Response) {
    this.logger.info("Received login request")

    const { email, password } = req.validatedBody as LoginDTO
    const { token, user } = await this.authService.login(email, password)

    return this.sendResponse(req, res, "Login successful", undefined, {
      token,
      user,
    })
  }
}
