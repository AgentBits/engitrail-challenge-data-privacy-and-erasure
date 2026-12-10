// A keyed pseudonym (HMAC-SHA256). Every rule is in the README.

/** The secret key. In production it comes from a secret store; tests pass their own. */
export type Key = string | Uint8Array;

/**
 * The lower-case hex HMAC-SHA256 of String(value) under the key, so the same value always gives
 * the same token. Throws "the key must be at least 16 bytes" for a shorter key.
 */
export function pseudonymise(value: string | number, key: Key): string {
  // Hint: node:crypto has createHmac.
  throw new Error("pseudonymise isn't built yet");
}
