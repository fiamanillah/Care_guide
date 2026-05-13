import { Request, Response } from "express"
import { BaseController } from "@/core/BaseController"
import { PostsService } from "./posts.service"
import { AppLogger } from "@/core/logging/logger"
import { NotFoundError, AuthorizationError } from "@/core/errors/AppError"

export class PostsController extends BaseController {
  private logger = new AppLogger("PostsController")

  constructor(private readonly postsService: PostsService) {
    super()
  }

  public async createPost(req: Request, res: Response) {
    const { title, body, tags } = req.validatedBody
    const authorId = req.user?.id
    if (!authorId) throw new AuthorizationError("Authentication required")

    const post = await this.postsService.create(
      authorId,
      title,
      body,
      tags || []
    )
    return this.sendCreatedResponse(req, res, post, "Post created")
  }

  public async listPosts(req: Request, res: Response) {
    const { page, limit } = this.extractPaginationParams(req)
    const result = await this.postsService.findAll(page, limit)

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
      "Posts list",
      result.data as any[]
    )
  }

  public async getPost(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const post = await this.postsService.findById(id)
    if (!post || post.isDeleted) throw new NotFoundError("Post")

    return this.sendResponse(req, res, "Post retrieved", undefined, post)
  }

  public async updatePost(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const post = await this.postsService.findById(id)
    if (!post || post.isDeleted) throw new NotFoundError("Post")

    if (req.user?.role !== "admin" && post.author.toString() !== req.user?.id) {
      throw new AuthorizationError("Not authorized to update this post")
    }

    const updated = await this.postsService.update(id, req.validatedBody)
    return this.sendResponse(req, res, "Post updated", undefined, updated)
  }

  public async deletePost(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const post = await this.postsService.findById(id)
    if (!post || post.isDeleted) throw new NotFoundError("Post")

    if (req.user?.role !== "admin" && post.author.toString() !== req.user?.id) {
      throw new AuthorizationError("Not authorized to delete this post")
    }

    await this.postsService.softDelete(id)
    return this.sendNoContentResponse(res)
  }

  public async getPostsByUser(req: Request, res: Response) {
    const { userId } = req.params as { userId: string }
    const result = await this.postsService.getPostsByUserAggregation(userId)

    if (!result) {
      throw new NotFoundError("User")
    }

    return this.sendResponse(
      req,
      res,
      "User posts retrieved",
      undefined,
      result
    )
  }
}
