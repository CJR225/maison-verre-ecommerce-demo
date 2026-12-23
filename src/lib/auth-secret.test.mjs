// Run with: node --test src/lib/auth-secret.test.mjs
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { readAuthSecret } from "./auth-secret.ts";

const read = (secret) => readAuthSecret({ BETTER_AUTH_SECRET: secret });

test("accepts 32 random bytes as base64 or hex", () => {
  for (const encoding of ["base64", "hex"]) {
    const secret = randomBytes(32).toString(encoding);
    assert.equal(read(secret), secret);
  }
});

test("rejects weak secrets without printing them", () => {
  const weak = {
    missing: undefined,
    empty: "",
    short: "secret",
    phrase: "maison-verre-production-secret-for-the-storefront-2026",
    "repeated character": "a".repeat(64),
    "16 random bytes, base64": randomBytes(16).toString("base64"),
    "24 random bytes, hex": randomBytes(24).toString("hex"),
    "Better Auth default": "better-auth-secret-12345678901234567890",
  };
  for (const [name, secret] of Object.entries(weak)) {
    assert.throws(
      () => read(secret),
      (e) => e.message.startsWith("BETTER_AUTH_SECRET must") && !(secret?.length > 6 && e.message.includes(secret)),
      name,
    );
  }
});

test("rejects BETTER_AUTH_SECRETS, which would bypass the check", () => {
  const BETTER_AUTH_SECRET = randomBytes(32).toString("base64");
  assert.throws(() => readAuthSecret({ BETTER_AUTH_SECRET, BETTER_AUTH_SECRETS: "1:weak" }), /Unset/);
});
