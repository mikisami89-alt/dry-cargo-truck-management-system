/** Supported Proteus virtual terminal truck tags. */
export const SUPPORTED_TRUCK_TAGS = [
  "TRUCK_101",
  "TRUCK_102",
  "TRUCK_103",
  "TRUCK_104",
  "TRUCK_105",
  "TRUCK_106",
  "TRUCK_107",
  "TRUCK_108",
  "TRUCK_109",
] as const;

export type TruckPresence = "INSIDE" | "OUTSIDE";
export type RfidDisplayStatus = "ENTERED" | "EXITED";

const truckStates: Record<string, TruckPresence> = {};

/**
 * Toggle yard presence: first scan = ENTERED, second = EXITED, alternating.
 */
export function resolveToggleFromTag(tag: string): {
  truckId: string;
  status: RfidDisplayStatus;
  gateType: "entry" | "exit";
  presence: TruckPresence;
} | null {
  const normalized = tag.trim().toUpperCase();
  if (!SUPPORTED_TRUCK_TAGS.includes(normalized as (typeof SUPPORTED_TRUCK_TAGS)[number])) {
    const match = normalized.match(/^TRUCK_10[1-9]$/);
    if (!match) {
      return null;
    }
  }

  const truckId = normalized.match(/^TRUCK_10[1-9]$/)?.[0] ?? normalized;

  let status: RfidDisplayStatus;
  let presence: TruckPresence;

  if (!truckStates[truckId] || truckStates[truckId] === "OUTSIDE") {
    truckStates[truckId] = "INSIDE";
    status = "ENTERED";
    presence = "INSIDE";
  } else {
    truckStates[truckId] = "OUTSIDE";
    status = "EXITED";
    presence = "OUTSIDE";
  }

  const gateType = status === "ENTERED" ? "entry" : "exit";

  return { truckId, status, gateType, presence };
}

export function getTruckPresence(truckId: string): TruckPresence | undefined {
  return truckStates[truckId.trim().toUpperCase()];
}

export function resetTruckStates(): void {
  for (const key of Object.keys(truckStates)) {
    delete truckStates[key];
  }
}
