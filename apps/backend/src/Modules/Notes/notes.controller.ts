import { Request, Response } from "express"
import { BaseController } from "@/core/BaseController"
import { NotesService } from "./notes.service"
import { AppLogger } from "@/core/logging/logger"
import { NotFoundError, AuthorizationError } from "@/core/errors/AppError"

export class NotesController extends BaseController {
  private logger = new AppLogger("NotesController")

  constructor(private readonly notesService: NotesService) {
    super()
  }

  public async createNote(req: Request, res: Response) {
    const { title, content, tags } = req.validatedBody
    const ownerId = req.user?.id
    if (!ownerId) throw new AuthorizationError("Authentication required")

    const note = await this.notesService.create(
      ownerId,
      title,
      content,
      tags || []
    )
    return this.sendCreatedResponse(req, res, note, "Note created")
  }

  public async listNotes(req: Request, res: Response) {
    const { page, limit } = this.extractPaginationParams(req)
    const isAdminViewSpecificUser =
      req.user?.role === "admin" && req.query.userId

    const result = isAdminViewSpecificUser
      ? await this.notesService.findByOwner(
        req.query.userId as string,
        page,
        limit
      )
      : req.user?.role === "admin" && req.query.all === "true"
        ? await this.notesService.findAll(page, limit)
        : await this.notesService.findByOwner(req.user!.id, page, limit)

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
      "Notes list",
      result.data as any[]
    )
  }

  public async getNote(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const note = await this.notesService.findById(id)
    if (!note || note.isDeleted) throw new NotFoundError("Note")

    // RBAC: Only owner or admin can view the note
    const isOwner = note.owner.toString() === req.user?.id
    const isAdmin = req.user?.role === "admin"

    if (!isOwner && !isAdmin) {
      throw new AuthorizationError("You are not authorized to view this note")
    }

    return this.sendResponse(req, res, "Note retrieved", undefined, note)
  }

  public async updateNote(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const note = await this.notesService.findById(id)
    if (!note || note.isDeleted) throw new NotFoundError("Note")

    // RBAC: Only owner or admin can update the note
    const isOwner = note.owner.toString() === req.user?.id
    const isAdmin = req.user?.role === "admin"

    if (!isOwner && !isAdmin) {
      throw new AuthorizationError("You are not authorized to update this note")
    }

    const updated = await this.notesService.update(id, req.validatedBody)
    return this.sendResponse(req, res, "Note updated", undefined, updated)
  }

  public async deleteNote(req: Request, res: Response) {
    const { id } = req.params as { id: string }
    const note = await this.notesService.findById(id)
    if (!note || note.isDeleted) throw new NotFoundError("Note")

    // RBAC: Only owner or admin can delete the note
    const isOwner = note.owner.toString() === req.user?.id
    const isAdmin = req.user?.role === "admin"

    if (!isOwner && !isAdmin) {
      throw new AuthorizationError("You are not authorized to delete this note")
    }

    await this.notesService.softDelete(id)
    return this.sendNoContentResponse(res)
  }
}
