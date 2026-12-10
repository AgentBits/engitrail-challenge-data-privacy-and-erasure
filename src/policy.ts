// The privacy policy: which columns hold personal data. You don't need to change this file.

/** direct: identifies a person on its own. quasi: identifies a person when combined. */
export type Sensitivity = "direct" | "quasi" | "none";

/**
 * pattern is `<table>.<column>`. The table part is a table name or `*` (any table). The column
 * part is a column name and may hold `*` wildcards (any run of characters, including none).
 * Names match case-insensitively.
 */
export type PolicyRule = { pattern: string; class: Sensitivity };

export type Policy = {
  rules: PolicyRule[];
  /** The class of a column that no rule matches. */
  default: Sensitivity;
  /** The column name that identifies a person in every table; analysts see it pseudonymised. */
  personKey: string;
};

/** The shop's policy, agreed with the data protection officer. */
export const shopPolicy: Policy = {
  default: "none",
  personKey: "customer_id",
  rules: [
    { pattern: "*.*email*", class: "direct" },
    { pattern: "*.*phone*", class: "direct" },
    { pattern: "*.full_name", class: "direct" },
    { pattern: "support_tickets.body", class: "direct" },
    { pattern: "*.*postcode*", class: "quasi" },
    { pattern: "*.birth_year", class: "quasi" },
  ],
};
