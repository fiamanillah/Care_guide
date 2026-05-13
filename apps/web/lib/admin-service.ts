import api from "./axios"
import { InterestGroup, UserPublic } from "@workspace/contracts"

export interface PaginatedUsers {
  data: UserPublic[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export const adminService = {
  async getAllUsers(page = 1, limit = 10): Promise<PaginatedUsers> {
    const response = await api.get("/admin/v1/users", {
      params: { page, limit },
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

  async getUsersByInterest(): Promise<InterestGroup[]> {
    const response = await api.get<{ data: InterestGroup[] }>(
      "/admin/v1/users-by-interest"
    )
    return response.data.data
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/admin/v1/users/${id}`)
  },
}
