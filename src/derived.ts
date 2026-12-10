// The derived tables. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";
import type { Key } from "./pseudonymise.ts";

/**
 * Rebuilds customer_summary and country_sales from scratch from customers and orders, in one
 * transaction.
 */
export function refreshDerived(db: DatabaseSync, key: Key): void {
  throw new Error("refreshDerived isn't built yet");
}
