import test from "node:test";
import assert from "node:assert/strict";

import {
  bytesToUuid,
  decodeVariant,
  decodeVersion,
  generateUuidV4,
  inspectUuid,
  normalizeUuid,
  uuidToBytes,
  UuidFormatError,
} from "../src/uuid.ts";

test("normalizes uppercase, braces, and URN forms", () => {
  const upper = "550E8400-E29B-41D4-A716-446655440000";
  assert.equal(normalizeUuid(upper), "550e8400-e29b-41d4-a716-446655440000");
  assert.equal(normalizeUuid(`{${upper}}`), "550e8400-e29b-41d4-a716-446655440000");
  assert.equal(normalizeUuid(`urn:uuid:${upper}`), "550e8400-e29b-41d4-a716-446655440000");
});

test("rejects malformed UUID values", () => {
  assert.throws(() => normalizeUuid("not-a-uuid"), UuidFormatError);
  assert.throws(() => normalizeUuid("550e8400e29b41d4a716446655440000"), UuidFormatError);
  assert.throws(() => normalizeUuid("550e8400-e29b-41d4-a716-44665544000"), UuidFormatError);
});

test("decodes a known v4 UUID", () => {
  const result = inspectUuid("550e8400-e29b-41d4-a716-446655440000");
  assert.equal(result.version, 4);
  assert.equal(result.versionLabel, "random");
  assert.equal(result.variant, "RFC 4122");
  assert.deepEqual(result.fields, {
    timeLow: "550e8400",
    timeMid: "e29b",
    timeHighAndVersion: "41d4",
    clockSeq: "a716",
    node: "446655440000",
  });
});

test("decodes NCS variant for the nil UUID", () => {
  const result = inspectUuid("00000000-0000-0000-0000-000000000000");
  assert.equal(result.version, 0);
  assert.equal(result.versionLabel, "reserved (nil)");
  assert.equal(result.variant, "NCS");
});

test("decodes Microsoft and future variants", () => {
  const microsoft = uuidToBytes("00000000-0000-0000-c000-000000000000");
  const future = uuidToBytes("00000000-0000-0000-e000-000000000000");
  assert.equal(decodeVariant(microsoft), "Microsoft");
  assert.equal(decodeVariant(future), "Future");
});

test("round-trips UUID bytes", () => {
  const uuid = "550e8400-e29b-41d4-a716-446655440000";
  const bytes = uuidToBytes(uuid);
  assert.equal(bytes.length, 16);
  assert.equal(bytesToUuid(bytes), uuid);
  assert.equal(decodeVersion(bytes), 4);
});

test("generates v4 UUIDs with RFC 4122 variants", () => {
  const seen = new Set<string>();
  for (let index = 0; index < 20; index += 1) {
    const uuid = generateUuidV4();
    const result = inspectUuid(uuid);
    assert.match(uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.equal(result.version, 4);
    assert.equal(result.variant, "RFC 4122");
    seen.add(uuid);
  }
  assert.ok(seen.size > 1);
});
