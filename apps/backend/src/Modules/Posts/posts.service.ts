import { Post } from "@/models/Post"
import { User } from "@/models/User"
import { AppLogger } from "@/core/logging/logger"
import { IPost } from "@/models/Post"
import { paginateMongoose } from "@/utils/paginationMongoose"
import mongoose from "mongoose"

export class PostsService {
  private logger = new AppLogger("PostsService")

  constructor() {}

  public async create(
    authorId: string,
    title: string,
    body: string,
    tags: string[] = []
  ) {
    const post = await Post.create({
      author: new mongoose.Types.ObjectId(authorId),
      title,
      body,
      tags,
    })
    return post
  }

  public async findById(id: string) {
    return Post.findById(id).lean()
  }

  public async findAll(page = 1, limit = 10) {
    return paginateMongoose(Post, { isDeleted: false }, page, limit)
  }

  public async findByAuthor(authorId: string, page = 1, limit = 10) {
    return paginateMongoose(
      Post,
      { author: new mongoose.Types.ObjectId(authorId), isDeleted: false },
      page,
      limit
    )
  }

  public async update(id: string, data: Partial<IPost>) {
    return Post.findByIdAndUpdate(id, data, { new: true })
  }

  public async softDelete(id: string) {
    return Post.findByIdAndUpdate(id, { isDeleted: true }, { new: true })
  }

  public async getPostsByUserAggregation(authorId: string) {
    // Aggregation: Get user with their posts using $lookup
    const result = await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(authorId) } },
      {
        $lookup: {
          from: "posts",
          localField: "_id",
          foreignField: "author",
          as: "posts",
        },
      },
      {
        $project: {
          _id: 1,
          email: 1,
          firstName: 1,
          lastName: 1,
          posts: {
            $filter: {
              input: "$posts",
              as: "post",
              cond: { $eq: ["$$post.isDeleted", false] },
            },
          },
        },
      },
    ])
    return result[0] || null
  }
}
