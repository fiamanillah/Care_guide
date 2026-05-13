import { Note } from "@/models/Note"
import { AppLogger } from "@/core/logging/logger"
import { INote } from "@/models/Note"
import { paginateMongoose } from "@/utils/paginationMongoose"
import mongoose from "mongoose"

export class NotesService {
  private logger = new AppLogger("NotesService")

  constructor() { }

  public async create(
    ownerId: string,
    title: string,
    content: string,
    tags: string[] = []
  ) {
    const note = await Note.create({
      owner: new mongoose.Types.ObjectId(ownerId),
      title,
      content,
      tags,
    })
    return note
  }

  public async findById(id: string) {
    return Note.findById(id)
  }

  public async findByOwner(ownerId: string, page = 1, limit = 10) {
    return paginateMongoose(
      Note,
      { owner: new mongoose.Types.ObjectId(ownerId), isDeleted: false },
      page,
      limit
    )
  }

  public async findAll(page = 1, limit = 10) {
    return paginateMongoose(
      Note,
      { isDeleted: false },
      page,
      limit,
      { createdAt: -1 },
      { path: "owner", select: "firstName lastName email" }
    )
  }

  public async update(id: string, data: Partial<INote>) {
    return Note.findByIdAndUpdate(id, data, { new: true })
  }

  public async softDelete(id: string) {
    return Note.findByIdAndUpdate(id, { isDeleted: true }, { new: true })
  }
}
