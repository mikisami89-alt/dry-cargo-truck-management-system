import type { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { Server, type Socket } from "socket.io";

import { ROLES } from "../../config/roles.js";
import {
  RFID_OPERATORS_ROOM,
  registerRfidSocketIo,
} from "./rfidSocketHub.js";
import { registerSocketIO, ROOMS } from "./realtimeEvents.js";

interface JwtUserPayload {
  id?: string;
  role?: string;
}

function defaultSocketOrigins(): string[] {
  return [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
  ];
}

function parseAllowedOrigins(): string[] {
  const raw = process.env.SOCKET_ALLOWED_ORIGINS?.trim();
  if (!raw) {
    return defaultSocketOrigins();
  }
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Attaches Socket.IO to the HTTP server with JWT auth (employee + admin).
 * Emits for RFID live updates use {@link emitRfidNewLog} from `rfidSocketHub`.
 */
export function attachRfidSocketServer(httpServer: HttpServer): Server {
  const allowedOrigins = parseAllowedOrigins();

  const io = new Server(httpServer, {
    path: "/socket.io",
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  registerRfidSocketIo(io);
  registerSocketIO(io); // Register for real-time events

  io.engine.on("connection_error", (err: Error) => {
    console.error("[RFID Socket] Engine connection error:", err.message);
  });

  io.use((socket: Socket, next: (err?: Error) => void) => {
    try {
      const auth = socket.handshake.auth as { token?: unknown } | undefined;
      const token =
        typeof auth?.token === "string" ? auth.token : undefined;

      if (!token) {
        return next(new Error("Unauthorized: token is required"));
      }
      if (!process.env.JWT_SECRET) {
        return next(new Error("Unauthorized: server misconfiguration"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET,
      ) as JwtUserPayload & { typ?: string };

      if (decoded.typ === "refresh") {
        return next(new Error("Forbidden: use an access token for socket auth"));
      }

      const role = decoded.role;
      // Allow all authenticated users for real-time updates
      if (role !== ROLES.ADMIN && role !== ROLES.EMPLOYEE && role !== ROLES.CUSTOMER && role !== ROLES.DRIVER) {
        return next(new Error("Forbidden: invalid role"));
      }

      const data = socket.data as { userId?: string; role?: string };
      data.userId = decoded.id;
      data.role = role;
      return next();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unauthorized: invalid token";
      return next(new Error(message));
    }
  });

  io.on("connection", (socket: Socket) => {
    const data = socket.data as { userId?: string; role?: string };
    const userId = data.userId;
    const role = data.role;

    void (async () => {
      try {
        // Join role-specific rooms for targeted broadcasts
        if (role === ROLES.EMPLOYEE || role === ROLES.ADMIN) {
          await socket.join(RFID_OPERATORS_ROOM);
        }
        if (role === ROLES.CUSTOMER) {
          await socket.join(ROOMS.CUSTOMERS);
        }
        if (role === ROLES.DRIVER) {
          await socket.join(ROOMS.DRIVERS);
        }
        if (role === ROLES.EMPLOYEE) {
          await socket.join(ROOMS.EMPLOYEES);
        }
        if (role === ROLES.ADMIN) {
          await socket.join(ROOMS.ADMINS);
        }

        // Join all users room
        await socket.join(ROOMS.ALL_USERS);

        console.log(
          `[Socket] Client connected: ${socket.id} user=${userId ?? "unknown"} role=${role ?? "?"} rooms=[${role}]`,
        );
      } catch (joinErr) {
        console.error(
          `[Socket] Failed to join rooms:`,
          joinErr instanceof Error ? joinErr.message : joinErr,
        );
      }

      const clients = io.engine?.clientsCount ?? io.sockets?.sockets?.size ?? 0;
      console.log(`[Socket.IO] Active clients: ${clients}`);
    })();

    socket.on("disconnect", (reason: string) => {
      console.log(
        `[RFID Socket] Client disconnected: ${socket.id} reason=${reason}`,
      );
    });

    socket.on("error", (err: Error) => {
      console.error(
        `[RFID Socket] Socket error (${socket.id}):`,
        err?.message ?? err,
      );
    });
  });

  const heartbeatInterval = setInterval(() => {
    io.to(RFID_OPERATORS_ROOM).emit("heartbeat", {
      status: "alive",
      timestamp: Date.now(),
    });
  }, 5000);

  // Clean up heartbeat on server shutdown
  io.on("close", () => {
    clearInterval(heartbeatInterval);
    console.log("[RFID Socket] Heartbeat stopped");
  });

  return io;
}
