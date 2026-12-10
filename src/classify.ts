// Classifying every column with the policy. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";
import type { Policy, Sensitivity } from "./policy.ts";

export type ColumnClass = {
  table: string;
  column: string;
  class: Sensitivity;
  /** The pattern of the rule that decided the class, or null when the policy's default did. */
  rule: string | null;
};

/**
 * Every column of every table (not SQLite's own sqlite_* tables), tables in code-unit order of
 * their names and columns in table order, each with its class. Throws "bad pattern <pattern>" for
 * a malformed rule.
 */
export function classifyColumns(db: DatabaseSync, policy: Policy): ColumnClass[] {
  // Hint: turn each pattern into a case-insensitive regular expression once, then pick the most
  // specific matching rule for each column using the README's precedence.
  throw new Error("classifyColumns isn't built yet");
}
