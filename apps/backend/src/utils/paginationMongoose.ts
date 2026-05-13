import { Document, Model } from "mongoose"

export interface PaginationResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export async function paginateMongoose<T extends Document>(
  model: Model<T>,
  filter: Record<string, any> = {},
  page = 1,
  limit = 10,
  sort: Record<string, any> = { createdAt: -1 },
  populate: any = null
): Promise<PaginationResult<T>> {
  const _page = Math.max(1, page)
  const _limit = Math.max(1, Math.min(100, limit))
  const skip = (_page - 1) * _limit

  const query = model.find(filter).sort(sort).skip(skip).limit(_limit)
  if (populate) query.populate(populate)

  const [data, total] = await Promise.all([
    query.lean(),
    model.countDocuments(filter),
  ])

  const totalPages = Math.max(1, Math.ceil(total / _limit))

  return {
    data: data.map((item: any) => ({
      ...item,
      id: item._id.toString(),
    })),
    total,
    page: _page,
    limit: _limit,
    totalPages,
    hasNext: _page < totalPages,
    hasPrevious: _page > 1,
  }
}
