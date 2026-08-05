import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";

import { processSerialRfidLine } from "./rfidEventProcessor.js";

const DEFAULT_PORT_PATH = "COM11";
const DEFAULT_BAUD_RATE = 9600;
const INITIAL_RECONNECT_MS = 1000;
const MAX_RECONNECT_MS = 30_000;

export interface RfidSerialListenerOptions {
  /** Serial device path (Windows: COM11, Linux: /dev/ttyUSB0) */
  path?: string;
  baudRate?: number;
}

let serialPort: SerialPort | null = null;
let parser: ReadlineParser | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let intentionalClose = false;
let reconnectAttempt = 0;
let hasLoggedInitialListen = false;

function getPortPath(): string {
  return process.env.RFID_SERIAL_PORT ?? DEFAULT_PORT_PATH;
}

function getBaudRate(): number {
  const raw = process.env.RFID_SERIAL_BAUD;
  if (raw === undefined || raw === "") {
    return DEFAULT_BAUD_RATE;
  }
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_BAUD_RATE;
}

function clearReconnectTimer(): void {
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect(): void {
  if (intentionalClose) {
    return;
  }
  clearReconnectTimer();
  const delay = Math.min(
    INITIAL_RECONNECT_MS * 2 ** reconnectAttempt,
    MAX_RECONNECT_MS,
  );
  reconnectAttempt += 1;
  const path = getPortPath();
  console.log(
    `[RFID Serial] Scheduling reconnect to ${path} in ${delay}ms (attempt ${reconnectAttempt})`,
  );
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    openPort();
  }, delay);
}

function attachPortHandlers(port: SerialPort, path: string): void {
  port.on("error", (err: Error) => {
    console.error(`[RFID Serial] Serial error on ${path}:`, err.message);
  });

  port.on("close", () => {
    console.log(`[RFID Serial] Serial disconnected: ${path}`);
    serialPort = null;
    parser = null;
    if (!intentionalClose) {
      scheduleReconnect();
    }
  });
}

function disposeFailedOpen(
  port: SerialPort,
  lineParser: ReadlineParser,
): void {
  lineParser.removeAllListeners();
  try {
    port.unpipe(lineParser);
  } catch {
    /* ignore */
  }
  port.removeAllListeners();
  try {
    port.destroy();
  } catch {
    /* ignore */
  }
}

function openPort(): void {
  if (intentionalClose) {
    return;
  }

  const path = getPortPath();
  const baudRate = getBaudRate();

  if (!hasLoggedInitialListen) {
    console.log(`Listening for RFID data on ${path}...`);
    hasLoggedInitialListen = true;
  }

  const port = new SerialPort({
    path,
    baudRate,
    autoOpen: false,
  });

  const lineParser = port.pipe(
    new ReadlineParser({ delimiter: "\n", includeDelimiter: false }),
  );

  lineParser.on("data", (chunk: Buffer | string) => {
    const raw = typeof chunk === "string" ? chunk : chunk.toString("utf8");
    const message = raw.replace(/\r$/, "").trimEnd();
    if (message.length === 0) {
      return;
    }
    console.log("[RFID Serial] Raw line:", JSON.stringify(message));
    void processSerialRfidLine(message).catch((err: unknown) => {
      const text = err instanceof Error ? err.message : String(err);
      console.error("[RFID Serial] Unhandled error in RFID processor:", text);
    });
  });

  port.open((err: Error | null | undefined) => {
    if (err) {
      console.error(
        `[RFID Serial] Failed to open ${path} at ${baudRate} baud:`,
        err.message,
      );
      disposeFailedOpen(port, lineParser);
      scheduleReconnect();
      return;
    }

    reconnectAttempt = 0;
    serialPort = port;
    parser = lineParser;
    attachPortHandlers(port, path);
    console.log(`${path} serial port opened.`);
  });
}

/**
 * Opens the RFID serial port (default COM12, 9600) and logs incoming lines.
 * Auto-reconnects on unexpected close or failed open until {@link stopRfidSerialListener} is called.
 */
export function startRfidSerialListener(
  options: RfidSerialListenerOptions = {},
): void {
  if (options.path !== undefined) {
    process.env.RFID_SERIAL_PORT = options.path;
  }
  if (options.baudRate !== undefined) {
    process.env.RFID_SERIAL_BAUD = String(options.baudRate);
  }

  intentionalClose = false;
  clearReconnectTimer();

  if (serialPort?.isOpen) {
    console.log(
      `[RFID Serial] Already connected on ${getPortPath()}, skipping new open.`,
    );
    return;
  }

  if (serialPort) {
    serialPort.removeAllListeners();
    serialPort.close(() => {
      serialPort = null;
      parser = null;
      openPort();
    });
    return;
  }

  openPort();
}

/**
 * Stops auto-reconnect and closes the serial port if open.
 */
export function stopRfidSerialListener(): Promise<void> {
  return new Promise((resolve) => {
    intentionalClose = true;
    clearReconnectTimer();
    hasLoggedInitialListen = false;
    reconnectAttempt = 0;

    if (!serialPort) {
      resolve();
      return;
    }

    const port = serialPort;
    serialPort = null;
    parser = null;

    if (!port.isOpen) {
      port.removeAllListeners();
      resolve();
      return;
    }

    port.close((err) => {
      if (err) {
        console.error("[RFID Serial] Error while closing port:", err.message);
      } else {
        console.log("[RFID Serial] Serial port closed (shutdown).");
      }
      port.removeAllListeners();
      resolve();
    });
  });
}
