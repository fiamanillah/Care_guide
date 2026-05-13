import api from "./axios"
import { NotePublic } from "@workspace/contracts"

export type Note = NotePublic

export interface PaginatedNotes {
  data: Note[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export const notesService = {
  async getMyNotes(
    page = 1,
    limit = 10,
    all = false,
    userId?: string
  ): Promise<PaginatedNotes> {
    const response = await api.get("/notes/v1/", {
      params: { page, limit, all: all || undefined, userId },
    })

    // Extract pagination from the nested meta.pagination structure
    const pagination = response.data.meta?.pagination || response.data.meta

    return {
      data: response.data.data,
      meta: {
        total: pagination.total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages:
          pagination.totalPages ||
          Math.ceil(pagination.total / pagination.limit),
      },
    }
  },

  async createNote(data: {
    title: string
    content: string
    tags?: string[]
  }): Promise<Note> {
    const response = await api.post<{ data: Note }>("/notes/v1/", data)
    return response.data.data
  },

  async updateNote(
    id: string,
    data: { title?: string; content?: string; tags?: string[] }
  ): Promise<Note> {
    const response = await api.put<{ data: Note }>(`/notes/v1/${id}`, data)
    return response.data.data
  },

  async deleteNote(id: string): Promise<void> {
    await api.delete(`/notes/v1/${id}`)
  },
}
