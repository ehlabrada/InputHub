// Experimental metadata only; not a hardware-ready profile format.
export interface ProfileMetadataV1 {
  schemaVersion: 1;
  controller: "dualsense-edge";
  name: string;
}

export function isProfileMetadataV1(value: unknown): value is ProfileMetadataV1 {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return record.schemaVersion === 1 && record.controller === "dualsense-edge" &&
    typeof record.name === "string" && record.name.trim().length > 0 && record.name.length <= 100;
}
