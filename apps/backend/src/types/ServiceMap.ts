import mongoose from "mongoose";
// import { Redis } from "ioredis";
// import Stripe from "stripe";

export interface ServiceMap {
  db: typeof mongoose;
  // redis: Redis;
  // stripe: Stripe;
}
