// The shop's database and two small helpers. You don't need to change this file.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Value = string | number | null;
export type Row = Record<string, Value>;

/** A fresh in-memory copy of the shop (data/shop.sql). Changes never touch the file. */
export function openShop(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../data/shop.sql", import.meta.url), "utf8"));
  return db;
}

/** Runs one SQL statement with optional parameters and returns its rows as plain objects. */
export function all(db: DatabaseSync, sql: string, ...params: Value[]): Row[] {
  return db
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as Row);
}

/** Wraps a name in double quotes for SQL, doubling any double quote inside it. */
export function quoteIdent(name: string): string {
  return `"${name.replaceAll('"', '""')}"`;
}
