// Masked views per role. They return rows and never change the database. Every rule is in the
// README.
import type { DatabaseSync } from "node:sqlite";
import type { Policy } from "./policy.ts";
import type { Key } from "./pseudonymise.ts";
import type { Row } from "./shop.ts";

export type Role = "support" | "analyst";

/** "ana.lima@example.com" becomes "a***@example.com"; a value that isn't an email is "[redacted]". */
export function maskEmail(value: string): string {
  throw new Error("maskEmail isn't built yet");
}

/** Every digit except the last three becomes "*"; other characters stay. */
export function maskPhone(value: string): string {
  throw new Error("maskPhone isn't built yet");
}

/** A number goes down to a multiple of 10; text keeps the part before its first space. */
export function generalise(value: string | number): string | number {
  throw new Error("generalise isn't built yet");
}

/**
 * Every row of the table, in rowid order, as the role may see it. Throws "unknown role <role>" or
 * "unknown table <table>".
 */
export function maskRows(
  db: DatabaseSync,
  table: string,
  role: Role,
  options: { policy: Policy; key: Key },
): Row[] {
  throw new Error("maskRows isn't built yet");
}
