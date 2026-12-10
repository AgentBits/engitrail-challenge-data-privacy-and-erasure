import { expect, it } from "vitest";
import { shopPolicy } from "../src/policy";
import { all, openShop, quoteIdent } from "../src/shop";

it("loads the shop with its source tables and empty derived tables", () => {
  const db = openShop();
  const count = (table: string) => all(db, `SELECT COUNT(*) AS n FROM ${table}`)[0].n;
  expect(["customers", "orders", "support_tickets"].map(count)).toEqual([8, 12, 6]);
  expect(["customer_summary", "country_sales", "erasure_log"].map(count)).toEqual([0, 0, 0]);
});

it("uses only made-up example.com emails and drama-range phone numbers", () => {
  const db = openShop();
  for (const { email, phone } of all(db, "SELECT email, phone FROM customers")) {
    expect(String(email)).toMatch(/@example\.com$/);
    if (phone !== null) expect(String(phone).replace(/\D/g, "")).toMatch(/7700900\d{3}$/);
  }
});

it("gives every policy rule its own pattern", () => {
  const patterns = shopPolicy.rules.map((r) => r.pattern);
  expect(new Set(patterns).size).toBe(patterns.length);
});

it("quoteIdent doubles quotes inside a name", () => {
  expect(quoteIdent('odd "name"')).toBe('"odd ""name"""');
});
