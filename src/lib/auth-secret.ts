/**
 * Better Auth only warns about weak secrets, and a guessed one lets attackers forge verification
 * tokens, so refuse to start instead. This can't prove the value is random, only that it looks it.
 */
export function readAuthSecret(env: Record<string, string | undefined> = process.env) {
  if (env.BETTER_AUTH_SECRETS) {
    throw new Error("Unset BETTER_AUTH_SECRETS: Better Auth would use it instead of the checked BETTER_AUTH_SECRET.");
  }

  const secret = env.BETTER_AUTH_SECRET ?? "";
  const encoding = /^[0-9a-f]+$/i.test(secret) ? "hex" : "base64";
  const bytes = Buffer.from(secret, encoding);
  // Node skips invalid characters when decoding, so compare the round trip.
  const wellFormed = bytes.toString(encoding) === (encoding === "hex" ? secret.toLowerCase() : secret);

  if (!wellFormed || bytes.length < 32 || new Set(bytes).size < 16) {
    throw new Error(
      "BETTER_AUTH_SECRET must be at least 32 random bytes, as base64 or hex. Generate one with: openssl rand -base64 32",
    );
  }
  return secret;
}
