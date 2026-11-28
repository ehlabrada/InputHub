import type { FeatureReader } from "./profile-read";

export * from "./profile-read";

export const DUALSENSE_EDGE = { vendorId: 0x054c, productId: 0x0df2 } as const;

// A connected device can be handed straight to readSlot().
export interface HidDevice extends FeatureReader {
  readonly vendorId: number;
  readonly productId: number;
  readonly productName: string;
  readonly opened: boolean;
  open(): Promise<void>;
  close(): Promise<void>;
}

export interface HidAccess {
  requestDevice(options: { filters: Array<{vendorId: number; productId: number}> }): Promise<HidDevice[]>;
  addEventListener(type: "disconnect", listener: (event: { device: HidDevice }) => void): void;
}

export async function connectEdge(hid: HidAccess): Promise<HidDevice | null> {
  const devices = await hid.requestDevice({ filters: [{ ...DUALSENSE_EDGE }] });
  const device = devices.find(d => d.vendorId === DUALSENSE_EDGE.vendorId && d.productId === DUALSENSE_EDGE.productId);
  if (!device) return null;
  if (!device.opened) await device.open();
  return device;
}

export async function disconnectEdge(device: HidDevice): Promise<void> {
  if (device.opened) await device.close();
}
