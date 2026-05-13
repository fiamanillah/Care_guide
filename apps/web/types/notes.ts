import { Note } from "@/lib/notes-service"

export type { NotePublic as Note } from "@workspace/contracts"

export interface PaginatedNotes {
  data: Note[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}
