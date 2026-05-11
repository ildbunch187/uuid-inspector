import { randomBytes } from "node:crypto";

export class UuidFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UuidFormatError";
  }
}

export type UuidVariant = "NCS" | "RFC 4122" | "Microsoft" | "Future";

export interface UuidFields {
  timeLow: string;
  timeMid: string;
  timeHighAndVersion: string;
  clockSeq: string;
  node: string;
}

export interface UuidInspection {
  canonical: string;
  version: number;
  versionLabel: string;
  variant: UuidVariant;
  fields: UuidFields;
  bytes: number[];
}

const CANONICAL_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const VERSION_LABELS: Record<number, string> = {
  0: "reserved (nil)",
  1: "time-based",
  2: "DCE security",
  3: "MD5 name-based",
  4: "random",
  5: "SHA-1 name-based",
  6: "reordered time",
  7: "Unix time-based",
  8: "custom",
};

export function normalizeUuid(input: string): string {
  let value = input.trim().toLowerCase();
  if (value.startsWith("urn:uuid:")) {
    value = value.slice("urn:uuid:".length);
  }
  if (value.startsWith("{") && value.endsWith("}")) {
    value = value.slice(1, -1);
  }
  if (!CANONICAL_PATTERN.test(value)) {
    throw new UuidFormatError("expected 8-4-4-4-12 hexadecimal groups");
  }
  return value;
}

export function uuidToBytes(input: string): Uint8Array {
  const canonical = normalizeUuid(input);
  const hex = canonical.replace(/-/g, "");
  const bytes = new Uint8Array(16);
  for (let index = 0; index < 16; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

export function bytesToUuid(bytes: Uint8Array): string {
  if (bytes.length !== 16) {
    throw new UuidFormatError("UUID byte arrays must contain exactly 16 bytes");
  }
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

export function decodeVersion(bytes: Uint8Array): number {
  return (bytes[6] >> 4) & 0x0f;
}

export function decodeVariant(bytes: Uint8Array): UuidVariant {
  const octet = bytes[8];
  if ((octet & 0x80) === 0) {
    return "NCS";
  }
  if ((octet & 0xc0) === 0x80) {
    return "RFC 4122";
  }
  if ((octet & 0xe0) === 0xc0) {
    return "Microsoft";
  }
  return "Future";
}

export function versionLabel(version: number): string {
  return VERSION_LABELS[version] ?? "unknown";
}

export function inspectUuid(input: string): UuidInspection {
  const canonical = normalizeUuid(input);
  const bytes = uuidToBytes(canonical);
  const version = decodeVersion(bytes);
  const hex = canonical.replace(/-/g, "");
  return {
    canonical,
    version,
    versionLabel: versionLabel(version),
    variant: decodeVariant(bytes),
    fields: {
      timeLow: hex.slice(0, 8),
      timeMid: hex.slice(8, 12),
      timeHighAndVersion: hex.slice(12, 16),
      clockSeq: hex.slice(16, 20),
      node: hex.slice(20, 32),
    },
    bytes: Array.from(bytes),
  };
}

export function generateUuidV4(): string {
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToUuid(bytes);
}
