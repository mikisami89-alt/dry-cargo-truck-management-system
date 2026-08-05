/**
 * Extracts a supported Proteus/Arduino truck tag (TRUCK_101 … TRUCK_109) from a line.
 * Handles plain tags and prefixed text such as "RFID Detected: TRUCK_101".
 */
export function extractSupportedTruckTag(line: string): string | null {
  const trimmed = line.replace(/\r$/, "").trim();
  if (!trimmed) {
    return null;
  }

  const embedded = trimmed.match(/\b(TRUCK_10[1-9])\b/);
  return embedded ? embedded[1] : null;
}

/**
 * Proteus approval only: ENTRY APPROVED / EXIT APPROVED (single source of truth for gate).
 */
export function parseStrictProteusApproval(
  line: string,
): "entry" | "exit" | null {
  const u = line.replace(/\r$/, "").trim().toUpperCase();
  if (/\bENTRY\s+APPROVED\b/.test(u)) {
    return "entry";
  }
  if (/\bEXIT\s+APPROVED\b/.test(u)) {
    return "exit";
  }
  return null;
}

/** Log label for approval lines (strict phrases only). */
export function describeStrictProteusApprovalLine(line: string): string {
  const t = line.replace(/\r$/, "").trim();
  const u = t.toUpperCase();
  if (/\bENTRY\s+APPROVED\b/.test(u)) return "ENTRY APPROVED";
  if (/\bEXIT\s+APPROVED\b/.test(u)) return "EXIT APPROVED";
  return t;
}
