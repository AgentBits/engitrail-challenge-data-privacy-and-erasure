import { expect, it } from "vitest";
import { classifyColumns } from "../../../src/classify";
import { refreshDerived } from "../../../src/derived";
import { erase } from "../../../src/erase";
import { maskRows } from "../../../src/mask";
import { shopPolicy } from "../../../src/policy";
import { all, openShop } from "../../../src/shop";

const key = "a-test-key-that-is-long-enough";
const clock = () => new Date("2026-12-09T12:00:00Z");

it("classifyColumns classifies the customers table with the shop's policy", () => {
  const customers = classifyColumns(openShop(), shopPolicy).filter((c) => c.table === "customers");
  expect(customers.map((c) => [c.column, c.class, c.rule])).toEqual([
    ["customer_id", "none", null],
    ["full_name", "direct", "*.full_name"],
    ["email", "direct", "*.*email*"],
    ["phone", "direct", "*.*phone*"],
    ["postcode", "quasi", "*.*postcode*"],
    ["birth_year", "quasi", "*.birth_year"],
    ["country", "none", null],
    ["created_at", "none", null],
  ]);
});

it("an analyst sees masked customers whose tokens still join to their orders", () => {
  const db = openShop();
  const [ana] = maskRows(db, "customers", "analyst", { policy: shopPolicy, key });
  expect(ana).toMatchObject({
    full_name: "[redacted]",
    email: "a***@example.com",
    phone: "***** ***101",
    postcode: "SW1A",
    birth_year: 1980,
    country: "GB",
  });
  expect(ana.customer_id).toMatch(/^[0-9a-f]{64}$/);
  const orders = maskRows(db, "orders", "analyst", { policy: shopPolicy, key });
  expect(orders.filter((o) => o.customer_id === ana.customer_id).map((o) => o.order_id)).toEqual([
    101, 102, 109,
  ]);
  expect(maskRows(db, "customers", "support", { policy: shopPolicy, key })[0].email).toBe(
    "ana.lima@example.com",
  );
});

it("erase removes Ana from the shop and writes an audit record", () => {
  const db = openShop();
  refreshDerived(db, key);
  const report = erase(db, 1, { key, clock });
  expect(report).toEqual({
    customerId: 1,
    erasedAt: "2026-12-09T12:00:00.000Z",
    rows: { customers: 1, orders: 3, support_tickets: 2, customer_summary: 1, country_sales: 1 },
  });
  expect(all(db, "SELECT COUNT(*) AS n FROM customers WHERE customer_id = 1")).toEqual([{ n: 0 }]);
  expect(all(db, "SELECT customer_id, ship_postcode FROM orders WHERE order_id = 101")).toEqual([
    { customer_id: null, ship_postcode: null },
  ]);
  expect(all(db, "SELECT * FROM country_sales WHERE country = 'GB'")).toEqual([
    { country: "GB", customers: 4, orders: 4, revenue_cents: 9525 },
  ]);
});
