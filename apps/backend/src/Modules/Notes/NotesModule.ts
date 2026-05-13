import { BaseModule } from "@/core/BaseModule"
import { AppLogger } from "@/core/logging/logger"
import { NotesService } from "./notes.service"
import { NotesController } from "./notes.controller"
import { validateRequest } from "@/middleware/validation"
import { createNoteSchema, updateNoteSchema, noteIdParams } from "./NotesDTO"
import { authenticateJWT, authorize } from "@/middleware/auth"

export class NotesModule extends BaseModule {
  public name: string = "NotesModule"
  public version: string = "1.0.0"
  public basePath: string = "/notes/v1/"
  public readonly dependencies?: string[] = undefined

  private logger = new AppLogger("NotesModule")

  protected async setupUseCases(): Promise<void> {
    this.registerService("NotesService", new NotesService())
  }

  protected async setupControllers(): Promise<void> {
    const svc = this.getService<NotesService>("NotesService")
    this.registerController("NotesController", new NotesController(svc))
  }

  protected async setupRoutes(): Promise<void> {
    const controller = this.getController<any>("NotesController")

    // All routes require authentication and appropriate roles
    const baseAuth = [authenticateJWT, authorize("user", "admin")]

    this.router.post(
      "/",
      ...baseAuth,
      validateRequest(createNoteSchema),
      controller.createNote.bind(controller)
    )
    this.router.get("/", ...baseAuth, controller.listNotes.bind(controller))
    this.router.get(
      "/:id",
      ...baseAuth,
      validateRequest(noteIdParams),
      controller.getNote.bind(controller)
    )
    this.router.put(
      "/:id",
      ...baseAuth,
      validateRequest(updateNoteSchema),
      controller.updateNote.bind(controller)
    )
    this.router.delete(
      "/:id",
      ...baseAuth,
      validateRequest(noteIdParams),
      controller.deleteNote.bind(controller)
    )
  }
}
