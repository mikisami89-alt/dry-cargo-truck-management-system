import { exec } from "node:child_process";
import { promisify } from "node:util";

const execAsync = promisify(exec);

/**
 * Frees a TCP port on Windows (netstat + taskkill).
 * No-op when nothing is listening.
 */
export async function freePort(port = process.env.PORT || 5001) {
  const portStr = String(port);

  try {
    const { stdout } = await execAsync(`netstat -ano | findstr :${portStr}`);
    if (!stdout?.trim()) {
      return { freed: false, pids: [] };
    }

    const pids = new Set();
    for (const line of stdout.trim().split("\n")) {
      const match = line.match(/LISTENING\s+(\d+)/);
      if (match) {
        pids.add(match[1]);
      }
    }

    if (pids.size === 0) {
      return { freed: false, pids: [] };
    }

    console.log(`[Port] Freeing port ${portStr} (${pids.size} process(es))...`);

    for (const pid of pids) {
      try {
        await execAsync(`taskkill /F /PID ${pid}`);
        console.log(`[Port] Terminated PID ${pid}`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[Port] Could not kill PID ${pid}: ${msg}`);
      }
    }

    await new Promise((r) => setTimeout(r, 400));
    return { freed: true, pids: [...pids] };
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : null;
    const msg = error instanceof Error ? error.message : String(error);
    // Windows: findstr exits 1 when no matches — port is already free
    if (
      code === 1 ||
      /command failed/i.test(msg) ||
      /findstr/i.test(msg)
    ) {
      return { freed: false, pids: [] };
    }
    throw error;
  }
}
