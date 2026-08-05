import mongoose from "mongoose";

const connectDB = async () => {
  const MONGO_URI = process.env.MONGO_URI?.trim();

  if (!MONGO_URI) {
    console.error("MongoDB config error: MONGO_URI is missing in .env");
    throw new Error("Missing MONGO_URI. Please set a valid MongoDB URI in .env");
  }

  const hasValidScheme =
    MONGO_URI.startsWith("mongodb://") || MONGO_URI.startsWith("mongodb+srv://");

  if (!hasValidScheme) {
    console.error(
      "MongoDB config error: Invalid MONGO_URI. It must start with mongodb:// or mongodb+srv://"
    );
    throw new Error(
      "Invalid MONGO_URI format. Expected mongodb:// or mongodb+srv://"
    );
  }

  try {
    process.env.MONGO_URI = MONGO_URI;
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
    return mongoose.connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error?.stack || error?.message || error}`);
    throw error;
  }
};

export default connectDB;
