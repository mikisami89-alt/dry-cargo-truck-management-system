import { apiRequest } from "./api";

export async function scanTruckRFID({ truckId, gateType }) {
  return apiRequest("/api/rfid/scan", {
    method: "POST",
    json: {
      truck: truckId,
      gateType,
    },
  });
}

export async function getRFIDLogs() {
  const response = await apiRequest("/api/rfid/logs");
  const rows = Array.isArray(response?.data) ? response.data : [];
  console.log("[RFID API] Loaded logs:", rows.length);
  return rows.map((log) => ({
    ...log,
    displayStatus: log.gateType === "exit" ? "EXITED" : "ENTERED",
  }));
}

