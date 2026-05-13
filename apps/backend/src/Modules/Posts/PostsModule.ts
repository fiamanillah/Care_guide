import { BaseModule } from "@/core/BaseModule"
import { AppLogger } from "@/core/logging/logger"
import { PostsService } from "./posts.service"
import { PostsController } from "./posts.controller"
import { validateRequest } from "@/middleware/validation"
import {
  createPostSchema,
  updatePostSchema,
  postIdParams,
  userIdParams,
} from "./PostsDTO"
import { authenticateJWT } from "@/middleware/auth"

export class PostsModule extends BaseModule {
  public name: string = "PostsModule"
  public version: string = "1.0.0"
  public basePath: string = "/posts/v1/"
  public readonly dependencies?: string[] = undefined
  private logger = new AppLogger("PostsModule")

  protected async onBeforeInit(): Promise<void> {
    this.logger.info("Initializing PostsModule...")
  }

  protected async onAfterInit(): Promise<void> {
    this.logger.info("PostsModule initialized successfully")
  }

  public async onShutdown(): Promise<void> {
    this.logger.info("Shutting down PostsModule...")
    await this.cleanup()
    this.logger.info("PostsModule shutdown complete")
  }
  protected async setupUseCases(): Promise<void> {
    this.registerService("PostsService", new PostsService())
  }

  protected async setupControllers(): Promise<void> {
    const svc = this.getService<PostsService>("PostsService")
    this.registerController("PostsController", new PostsController(svc))
  }

  protected async setupRoutes(): Promise<void> {
    const controller = this.getController<any>("PostsController")

    // POST /posts/v1/ (create — requires auth)
    this.router.post(
      "/",
      authenticateJWT,
      validateRequest(createPostSchema),
      controller.createPost.bind(controller)
    )

    // GET /posts/v1/user/:userId (public — aggregation endpoint for user posts)
    this.router.get(
      "/user/:userId",
      validateRequest(userIdParams),
      controller.getPostsByUser.bind(controller)
    )

    // GET /posts/v1/ (public list)
    this.router.get("/", controller.listPosts.bind(controller))

    // GET /posts/v1/:id (public get)
    this.router.get(
      "/:id",
      validateRequest(postIdParams),
      controller.getPost.bind(controller)
    )

    // PUT /posts/v1/:id (update — requires auth)
    this.router.put(
      "/:id",
      authenticateJWT,
      validateRequest(updatePostSchema),
      controller.updatePost.bind(controller)
    )

    // DELETE /posts/v1/:id (delete — requires auth)
    this.router.delete(
      "/:id",
      authenticateJWT,
      validateRequest(postIdParams),
      controller.deletePost.bind(controller)
    )
  }
}
