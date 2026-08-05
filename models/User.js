import mongoose from "mongoose";
import { ROLES } from "../config/roles.js";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    /** Display name — used across all roles */
    name: { type: String, required: true, trim: true },
    /** Alias stored alongside name for schema completeness */
    fullName: { type: String, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    /** bcrypt hash — never returned to clients */
    password: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
    },
    /** true when the account was provisioned by an admin (driver / employee) */
    createdByAdmin: { type: Boolean, default: false },
    /** Account lifecycle state */
    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    ratings: [{ type: Number, min: 1, max: 5 }],
    averageRating: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/** Keep fullName in sync with name on every save */
userSchema.pre("save", async function preSave() {
  if (this.isModified("name") || !this.fullName) {
    this.fullName = this.name;
  }

  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
