import http from "node:http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import truckRoutes from "./routes/truck.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import driverRoutes from "./routes/driver.routes.js";
import rfidRoutes from "./routes/rfid.routes.js";
import ratingRoutes from "./routes/rating.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import { attachRfidSocketServer } from "./src/socket/initRfidSocket.ts";
import {
  startRfidSerialListener,
  stopRfidSerialListener,
} from "./src/services/rfidSerialService.ts";
import {
  getRfidSocketIo,
  unregisterRfidSocketIo,
} from "./src/socket/rfidSocketHub.ts";
import { freePort } from "./scripts/freePort.mjs";

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

let socketServer = null;
let isShuttingDown = false;
let isListening = false;

const PORT = Number(process.env.PORT) || 5001;

const corsOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/trucks", truckRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/driver", driverRoutes);
app.use("/api/rfid", rfidRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/employee", employeeRoutes);

app.get("/", (_req, res) => {
  res.send("Dry Cargo Truck Management System API is running");
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({ success: true, message: "API is healthy" });
});

function logSocketClients(label) {
  const io = getRfidSocketIo();
  if (!io) return;
  const count = io.engine?.clientsCount ?? io.sockets?.sockets?.size ?? 0;
  console.log(`[Socket.IO] ${label} — active clients: ${count}`);
}

async function cleanup(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  console.log(`\n[Server] Graceful shutdown (${signal})...`);

  try {
    await stopRfidSerialListener();
    console.log("[Serial] COM port closed");
  } catch (err) {
    console.error("[Serial] Shutdown error:", err?.message ?? err);
  }

  if (socketServer) {
    try {
      socketServer.removeAllListeners();
      await new Promise((resolve) => {
        socketServer.close(() => {
          console.log("[Socket.IO] Closed");
          resolve();
        });
      });
    } catch (err) {
      console.error("[Socket.IO] Close error:", err?.message ?? err);
    }
    unregisterRfidSocketIo();
    socketServer = null;
  }

  if (isListening) {
    await new Promise((resolve) => {
      httpServer.close((err) => {
        if (err) {
          console.error("[HTTP] Close error:", err.message);
        } else {
          console.log("[HTTP] Server closed");
        }
        isListening = false;
        resolve();
      });
    });
  }

  console.log("[Server] Shutdown complete");
}

function registerShutdownHandlers() {
  const run = (signal) => {
    cleanup(signal)
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  };

  process.once("SIGINT", () => run("SIGINT"));
  process.once("SIGTERM", () => run("SIGTERM"));
  process.once("SIGUSR2", () => run("SIGUSR2"));

  process.once("uncaughtException", (error) => {
    console.error("[Server] Uncaught exception:", error);
    run("uncaughtException");
  });

  process.once("unhandledRejection", (reason) => {
    console.error("[Server] Unhandled rejection:", reason);
    run("unhandledRejection");
  });
}

async function startHttpServer() {
  if (isListening) {
    console.warn("[Server] HTTP server already listening, skip duplicate listen");
    return;
  }

  await new Promise((resolve, reject) => {
    const onError = async (err) => {
      httpServer.removeListener("error", onError);

      if (err.code === "EADDRINUSE") {
        console.warn(`[Server] Port ${PORT} in use — attempting to free it...`);
        try {
          await freePort(PORT);
        } catch (freeErr) {
          reject(freeErr);
          return;
        }

        httpServer.once("error", (retryErr) => {
          httpServer.removeListener("listening", onListening);
          reject(retryErr);
        });
        httpServer.once("listening", onListening);
        httpServer.listen(PORT);
        return;
      }

      reject(err);
    };

    const onListening = () => {
      httpServer.removeListener("error", onError);
      isListening = true;
      console.log(`[Server] Running on port ${PORT}`);
      console.log(`[Server] Socket.IO at http://localhost:${PORT}/socket.io`);
      logSocketClients("ready");
      resolve();
    };

    httpServer.once("error", onError);
    httpServer.once("listening", onListening);
    httpServer.listen(PORT);
  });
}

const startServer = async () => {
  registerShutdownHandlers();

  try {
    if (process.env.KILL_PORT_ON_START !== "false") {
      await freePort(PORT);
    }

    socketServer = attachRfidSocketServer(httpServer);
    console.log("[Server] Socket.IO attached (single instance)");

    await connectDB();

    startRfidSerialListener();

    await startHttpServer();
  } catch (error) {
    console.error(`[Server] Failed to start: ${error?.message ?? error}`);
    await cleanup("startup-error");
    process.exit(1);
  }
};

startServer();
