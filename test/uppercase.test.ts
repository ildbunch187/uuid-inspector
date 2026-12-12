import test from "node:test";
import assert from "node:assert/strict";

import { inspectUuid, normalizeUuid } from "../src/uuid.ts";

test("accepts uppercase and URN UUID input", () => {
  const upper = "550E8400-E29B-41D4-A716-446655440000";
  assert.equal(normalizeUuid(upper), "550e8400-e29b-41d4-a716-446655440000");
  const result = inspectUuid(`urn:uuid:${upper}`);
  assert.equal(result.version, 4);
  assert.equal(result.variant, "RFC 4122");
});
