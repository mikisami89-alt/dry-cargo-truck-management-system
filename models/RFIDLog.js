import mongoose from "mongoose";

const rfidLogSchema = new mongoose.Schema(
  {
    truck: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", required: true },
    gateType: { type: String, enum: ["entry", "exit"], required: true },
    scannedAt: { type: Date, default: Date.now },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    source: {
      type: String,
      enum: ["manual", "proteus_serial"],
      default: "manual",
    },
  },
  { timestamps: true }
);

const RFIDLog = mongoose.model("RFIDLog", rfidLogSchema);
export default RFIDLog;
