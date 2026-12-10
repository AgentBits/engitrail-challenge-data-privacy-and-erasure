// Erasing one person on request. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";
import type { Key } from "./pseudonymise.ts";

/** How many rows each table changed (deleted or updated). The audit record stores exactly this. */
export type ErasureRows = {
  customers: number;
  orders: number;
  support_tickets: number;
  customer_summary: number;
  country_sales: number;
};

export type ErasureReport = {
  customerId: number;
  /** clock().toISOString() */
  erasedAt: string;
  rows: ErasureRows;
};

/**
 * Removes or anonymises the customer in every table, adjusts the derived tables and writes one
 * erasure_log row, all in one transaction: on any error nothing changes. Throws
 * "unknown customer <id>" when there's no such customer.
 */
export function erase(
  db: DatabaseSync,
  customerId: number,
  options: { key: Key; clock: () => Date },
): ErasureReport {
  throw new Error("erase isn't built yet");
}
