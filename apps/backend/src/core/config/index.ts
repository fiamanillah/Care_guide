import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Get current file's directory in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the backend root
const result = dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

// Handle .env loading errors
if (result.error) {
  if (result.error.message.includes("ENOENT")) {
    if (process.env.NODE_ENV !== "production") {
      throw new Error(
        "⚠️  .env file not found. Please create one based on .env.example",
      );
    } else {
      console.warn(
        "⚠️  .env file not found. Using provided environment variables.",
      );
    }
  } else {
    throw new Error(`Failed to load .env file: ${result.error.message}`);
  }
}

// Validate and parse configuration
export const config = {
  server: {
    port: parseInt(process.env.PORT || "3030", 10),
    env: process.env.NODE_ENV || "development",
    isProduction: process.env.NODE_ENV === "production",
    isDevelopment: process.env.NODE_ENV === "development",
    isTest: process.env.NODE_ENV === "test",
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || "30000", 10),
  },
  database: {
    url: process.env.DATABASE_URL || "mongodb://localhost:27017/secure_notes",
    logging: process.env.DB_LOGGING === "true",
  },
  security: {
    cors: {
      allowedOrigins: process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3001,http://localhost:3002",
    },
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
      max: parseInt(process.env.RATE_LIMIT_MAX || "100", 10),
    },
    jwt: {
      secret: process.env.JWT_SECRET || "super-secret-key-for-development",
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      issuer: process.env.JWT_ISSUER || "secure-notes-api",
    },
  },
  defaultAdmin: {
    email: process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com",
    password: process.env.DEFAULT_ADMIN_PASSWORD || "change-me-immediately",
    firstName: process.env.DEFAULT_ADMIN_FIRST_NAME || "System",
    lastName: process.env.DEFAULT_ADMIN_LAST_NAME || "Admin",
  },
  logging: {
    level: process.env.LOG_LEVEL || "debug",
    path: process.env.LOG_FILE_PATH || "logs/app.log",
  },
} as const;

export default config;
