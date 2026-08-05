import mongoose from "mongoose";

/** Operational state at the yard / on the road */
export const TRUCK_STATUSES = [
  "available",
  "booked",
  "in-yard",
  "in-transit",
  "maintenance",
];

export const OWNERSHIP_TYPES = ["company", "driver"];
export const TRUCK_TYPES = ["flatbed", "box", "refrigerated", "tanker", "other"];

const truckSchema = new mongoose.Schema(
  {
    truckNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    capacity: { type: Number, required: true },
    ownershipType: {
      type: String,
      enum: OWNERSHIP_TYPES,
      required: [true, "ownershipType is required"],
    },
    truckType: {
      type: String,
      enum: TRUCK_TYPES,
      default: "other",
    },
    /**
     * At most one truck per driver (enforced by unique index).
     * Company-owned trucks may omit driver until admin assigns one.
     * Driver-owned trucks must set driver on create (see pre-validate).
     */
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true,
    },
    status: {
      type: String,
      enum: TRUCK_STATUSES,
      default: "available",
    },
  },
  { timestamps: true }
);

truckSchema.pre("validate", function enforceDriverOwnership() {
  if (this.ownershipType === "driver" && !this.driver) {
    this.invalidate("driver", "Driver is required when ownershipType is driver");
  }
});

const Truck = mongoose.model("Truck", truckSchema);
export default Truck;
