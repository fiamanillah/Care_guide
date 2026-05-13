import { InfrastructureProvider } from "@/core/InfrastructureProvider";
import { errorMapperRegistry } from "@/core/errors/ErrorMapperRegistry";
import { AppError, ConflictError, NotFoundError } from "@/core/errors/AppError";
import { HTTPStatusCode } from "@/types/HTTPStatusCode";
import mongoose from "mongoose";

export class MongooseProvider
  implements InfrastructureProvider<typeof mongoose>
{
  public name = "Mongoose Database";

  constructor(private readonly connectionString: string) {
    // Register the error mapper when the provider is initialized
    errorMapperRegistry.register(this.mapMongooseError.bind(this));
  }

  public getClient(): typeof mongoose {
    return mongoose;
  }

  public async connect(): Promise<void> {
    if (!this.connectionString) {
      throw new Error("MongoDB connection string is missing");
    }
    await mongoose.connect(this.connectionString);
  }

  public async disconnect(): Promise<void> {
    await mongoose.disconnect();
  }

  /**
   * Translates Mongoose ORM errors into standard domain AppErrors
   */
  private mapMongooseError(err: unknown): AppError | null {
    // Handle Mongoose Duplicate Key Error (11000)
    if ((err as any).code === 11000) {
      return new ConflictError("A record with this data already exists", {
        fields: (err as any).keyPattern,
        constraint: "unique_constraint",
      });
    }

    // Handle Mongoose Validation Error
    if (err instanceof mongoose.Error.ValidationError) {
      return new AppError({
        statusCode: HTTPStatusCode.BAD_REQUEST,
        message: "Invalid data provided",
        code: "VALIDATION_ERROR",
        details: err.errors,
      });
    }

    // Handle Mongoose Cast Error (e.g., invalid ObjectId)
    if (err instanceof mongoose.Error.CastError) {
      return new NotFoundError(
        `Record not found with ${err.path}: ${err.value}`,
        {
          path: err.path,
          value: err.value,
        },
      );
    }

    // Return null if it's not a handled Mongoose error, allowing other mappers to try
    return null;
  }
}
