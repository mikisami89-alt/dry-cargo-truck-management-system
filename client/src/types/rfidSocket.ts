export type RfidGateEventLabel = "ENTRY" | "EXIT";

/** Payload broadcast on `rfid:new-log` after MongoDB save. */
export interface RfidNewLogPayload {
  truckId: string;
  event: RfidGateEventLabel;
  gateType: "entry" | "exit";
  source: "manual" | "proteus_serial";
  timestamp: string;
  log: Record<string, unknown>;
}

/** @deprecated Use {@link RfidNewLogPayload} */
export type RfidNewScanPayload = RfidNewLogPayload;
