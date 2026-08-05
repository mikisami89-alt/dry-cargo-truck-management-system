import type { Document } from "mongoose";

export type RfidGateSource = "manual" | "proteus_serial";

export interface RecordRfidGateScanParams {
  truckId: string;
  gateType: "entry" | "exit";
  verifiedBy?: string;
  source?: RfidGateSource;
}

export interface RecordRfidGateScanResult {
  truck: Document;
  log: Document;
}

export function recordRfidGateScan(
  params: RecordRfidGateScanParams,
): Promise<RecordRfidGateScanResult>;
