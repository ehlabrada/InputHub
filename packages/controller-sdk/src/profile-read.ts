// Adapted from samaBR85/DSEdge-Studio, web/proto.js and docs/PROTOCOL.md.
// Cross-checked against steffalon's bytesToProfile.ts. See third-party/ for MIT notices
// and docs/research/upstream-audit.md for pinned revisions.
export const SLOT_BASE = { triangle: 0x70, square: 0x73, cross: 0x76, circle: 0x79 } as const;
export type Slot = keyof typeof SLOT_BASE;
export interface FeatureReader { receiveFeatureReport(reportId: number): Promise<DataView> }
type Parts = readonly [Uint8Array, Uint8Array, Uint8Array];
export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function label(bytes: Uint8Array): string {
  return new TextDecoder("utf-16le").decode(bytes).split("\0")[0] ?? "";
}
export function decodeSlot(slot: Slot, parts: Parts) {
  const [a,b,c] = parts;
  const base = SLOT_BASE[slot];
  for (const [i,p] of parts.entries()) {
    if (p.length !== 64 || p[0] !== base+i) throw new Error("Invalid profile report framing");
  }
  const raw = parts.map(p => p.slice());
  if (a[1] === 16) return { slot, empty: true as const, raw };
  if (a[1] !== 0 || b[1] !== 1 || c[1] !== 2) throw new Error("Unexpected profile part index");
  const payload = new Uint8Array(170);
  payload.set(a.subarray(2,60),0);
  payload.set(b.subarray(2,60),58);
  payload.set(c.subarray(2,56),116);
  const stored = new DataView(c.buffer,c.byteOffset,c.byteLength).getUint32(56,true);
  return {
    slot, empty: false as const, raw,
    checksumValid: crc32(payload) === stored,
    name: label(a.subarray(6,60)) + label(b.subarray(2,28)),
    id: Array.from(b.subarray(28,44)),
    leftStick: { curveType:c[30]!, modifier:b[44]!, curve:Array.from(b.subarray(47,53)) },
    rightStick: { curveType:c[32]!, modifier:b[53]!, curve:[...b.subarray(56,60),...c.subarray(2,4)] },
    leftTrigger: { min:c[4]!, max:c[5]! },
    rightTrigger: { min:c[6]!, max:c[7]! },
    buttons: Array.from(c.subarray(10,26))
  };
}
// Chromium may return a feature report with or without the leading report ID
// byte depending on platform. Normalize both to a 64-byte [id, ...payload] part.
export function framePart(id: number, view: DataView): Uint8Array {
  const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
  const part = new Uint8Array(64);
  part[0] = id;
  if (bytes.length === 63) part.set(bytes, 1);
  else if (bytes.length === 64 && bytes[0] === id) part.set(bytes.subarray(1), 1);
  else throw new Error("Unexpected WebHID payload size: " + bytes.length);
  return part;
}
export async function readSlot(reader: FeatureReader, slot: Slot) {
  const parts: Uint8Array[] = [];
  for (let i=0;i<3;i++) {
    const id = SLOT_BASE[slot]+i;
    parts.push(framePart(id, await reader.receiveFeatureReport(id)));
  }
  return decodeSlot(slot,[parts[0]!,parts[1]!,parts[2]!]);
}
