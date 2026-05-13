import mongoose from "mongoose"
import bcrypt from "bcrypt"
import { User, UserRole, AccountStatus } from "../models/User"
import { config } from "../core/config"

async function seedAdmin() {
  try {
    console.log("Connecting to MongoDB...")
    await mongoose.connect(config.database.url)
    console.log("Connected successfully.")

    const { email, password, firstName, lastName } = config.defaultAdmin

    const existingAdmin = await User.findOne({ email })
    if (existingAdmin) {
      console.log(`Admin with email ${email} already exists. Skipping...`)
      process.exit(0)
    }

    console.log("Creating default admin user...")
    const hashedPassword = await bcrypt.hash(password, 12)

    const admin = await User.create({
      email,
      firstName,
      lastName,
      password: hashedPassword,
      role: UserRole.admin,
      status: AccountStatus.active,
      interests: ["admin", "system"],
    })

    console.log("Admin user created successfully:")
    console.log(`Email: ${admin.email}`)
    console.log(`Role: ${admin.role}`)

    process.exit(0)
  } catch (error) {
    console.error("Error seeding admin:", error)
    process.exit(1)
  }
}

seedAdmin()
