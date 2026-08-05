/**
 * One-off: delete a truck by truckNumber and related RFID logs + bookings.
 * Usage: node scripts/deleteTruckByNumber.mjs 3907
 */
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const truckNumber = String(process.argv[2] || "").trim();
if (!truckNumber) {
  console.error("Usage: node scripts/deleteTruckByNumber.mjs <truckNumber>");
  process.exit(1);
}

const uri = process.env.MONGO_URI?.trim();
if (!uri) {
  console.error("MONGO_URI missing in .env");
  process.exit(1);
}

await mongoose.connect(uri);

const trucks = mongoose.connection.collection("trucks");
const rfidlogs = mongoose.connection.collection("rfidlogs");
const bookings = mongoose.connection.collection("bookings");

const truck = await trucks.findOne({ truckNumber });
if (!truck) {
  console.log(`No truck found with truckNumber="${truckNumber}"`);
  await mongoose.disconnect();
  process.exit(0);
}

const id = truck._id;
const rf = await rfidlogs.deleteMany({ truck: id });
const bk = await bookings.deleteMany({ truck: id });
const tr = await trucks.deleteOne({ _id: id });

console.log(JSON.stringify({
  truckNumber,
  truckId: String(id),
  rfidlogsDeleted: rf.deletedCount,
  bookingsDeleted: bk.deletedCount,
  truckDeleted: tr.deletedCount,
}, null, 2));

await mongoose.disconnect();
