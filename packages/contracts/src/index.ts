export enum UserRole {
  admin = "admin",
  user = "user",
}

export enum AccountStatus {
  active = "active",
  inactive = "inactive",
  suspended = "suspended",
  pending_verification = "pending_verification",
}

export interface Timestamped<TDate = string> {
  createdAt: TDate
  updatedAt: TDate
}

export interface UserCore<TDate = string> extends Timestamped<TDate> {
  email: string
  username?: string
  firstName: string
  lastName: string
  displayName?: string
  role: UserRole
  status: AccountStatus
  emailVerifiedAt?: TDate
  bio?: string
  interests: string[]
  avatarUrl?: string
  isDeleted: boolean
  lastLoginAt?: TDate
  deletedAt?: TDate
}

export interface UserRecord<TDate = string> extends UserCore<TDate> {
  password: string
}

export interface UserPublic extends UserCore<string> {
  id: string
}

export interface UserPreview {
  id: string
  email: string
  firstName: string
  lastName: string
}

export interface NoteCore<TDate = string> extends Timestamped<TDate> {
  title: string
  content: string
  owner: string
  tags: string[]
  isDeleted: boolean
}

export interface NoteRecord<TDate = string> extends NoteCore<TDate> {}

export interface NotePublic extends NoteCore<string> {
  id: string
}

export interface PostCore<TDate = string> extends Timestamped<TDate> {
  title: string
  body: string
  author: string
  tags: string[]
  isDeleted: boolean
}

export interface PostRecord<TDate = string> extends PostCore<TDate> {}

export interface PostPublic extends PostCore<string> {
  id: string
}

export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  meta?: {
    requestId: string
    timestamp: string
    [key: string]: any
  }
  data?: T
}

export interface AuthResponse {
  success: boolean
  message: string
  data: AuthPayload
  meta?: ApiResponse["meta"]
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  meta: ApiResponse["meta"] & {
    pagination: PaginationInfo
  }
}

export interface PaginationResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface AuthPayload {
  token: string
  user: UserPublic
}

export interface RegisterRequest {
  email: string
  firstName: string
  lastName: string
  password: string
  interests?: string[]
}

export interface LoginRequest {
  email: string
  password: string
}

export interface InterestGroup {
  interest: string
  users: UserPreview[]
  count: number
}

export interface UserPostsAggregation {
  id: string
  email: string
  firstName: string
  lastName: string
  posts: PostPublic[]
}
