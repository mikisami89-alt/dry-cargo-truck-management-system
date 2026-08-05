/**
 * One-time admin seed script.
 * Usage:  node scripts/seedAdmin.mjs
 *
 * Creates an admin account if one doesn't already exist.
 * Edit the credentials below before running.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const ADMIN_NAME = "System Admin";
const ADMIN_EMAIL = "admin@drycargo.com";
const ADMIN_PASSWORD = "Admin@1234";   // ← change before production

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
    console.error("❌  MONGO_URI is not set in .env");
    process.exit(1);
}

await mongoose.connect(MONGO_URI);
console.log("✅  MongoDB connected");

// Inline schema — avoids importing the full model tree
const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        fullName: { type: String },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true },
        role: { type: String, default: "customer" },
        createdByAdmin: { type: Boolean, default: false },
        status: { type: String, default: "active" },
    },
    { timestamps: true }
);

const User = mongoose.models.User ?? mongoose.model("User", userSchema);

const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
if (existing) {
    if (existing.role !== "admin") {
        existing.role = "admin";
        existing.status = "active";
        await existing.save();
        console.log(`⚠️   Existing user promoted to admin: ${ADMIN_EMAIL}`);
    } else {
        console.log(`ℹ️   Admin already exists: ${ADMIN_EMAIL}`);
    }
} else {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.create({
        name: ADMIN_NAME,
        fullName: ADMIN_NAME,
        email: ADMIN_EMAIL.toLowerCase(),
        password: hash,
        role: "admin",
        createdByAdmin: false,
        status: "active",
    });
    console.log(`✅  Admin created: ${ADMIN_EMAIL}`);
}

await mongoose.disconnect();
console.log("✅  Done");
