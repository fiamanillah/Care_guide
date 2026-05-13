export type {
  ApiResponse,
  PaginatedResponse,
  PaginationInfo,
  PaginationResult,
} from "@workspace/contracts"

export type FilterHandler = (value: any) => Record<string, any>

// Type for pagination options
export interface PaginationOptions {
  page: number
  limit: number
  offset: number
}
