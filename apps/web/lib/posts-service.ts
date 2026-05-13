import api from "./axios"
import {
  PostPublic,
  UserPostsAggregation as SharedUserPostsAggregation,
} from "@workspace/contracts"

export type Post = PostPublic

export interface PaginatedPosts {
  data: Post[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export type UserPostsAggregation = SharedUserPostsAggregation

export const postsService = {
  async getAllPosts(page = 1, limit = 10): Promise<PaginatedPosts> {
    const response = await api.get("/posts/v1/", {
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

  async getUserPosts(userId: string): Promise<UserPostsAggregation> {
    const response = await api.get<{ data: UserPostsAggregation }>(
      `/posts/v1/user/${userId}`
    )
    return response.data.data
  },

  async createPost(data: {
    title: string
    body: string
    tags?: string[]
  }): Promise<Post> {
    const response = await api.post<{ data: Post }>("/posts/v1/", data)
    return response.data.data
  },
}
