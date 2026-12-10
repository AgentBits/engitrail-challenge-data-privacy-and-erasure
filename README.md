# EngiTrail data challenge: Privacy and erasure

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Advanced**.
Interview type: **coding**.

## The problem

An online shop keeps customers, orders and support tickets in one database, plus two derived tables
that the reporting jobs build from them. Analysts have been reading full emails and phone numbers
for months, because nobody decided who may see what. Then a customer asked to be forgotten, and the
team found her email in a support ticket she'd opened as a guest, and her pseudonymous token in a
summary table nobody remembered. The data protection officer now wants three things: every column
classified, masked views per role, and an erasure that leaves no trace and can be proved.

The database is built in memory from `data/shop.sql` by `openShop()` (`src/shop.ts`). The shop's
policy is in `src/policy.ts`. Build:

| Module                | What you build                                        |
| --------------------- | ----------------------------------------------------- |
| `src/classify.ts`     | `classifyColumns(db, policy)`                         |
| `src/pseudonymise.ts` | `pseudonymise(value, key)`                            |
| `src/mask.ts`         | `maskEmail`, `maskPhone`, `generalise` and `maskRows` |
| `src/derived.ts`      | `refreshDerived(db, key)`                             |
| `src/erase.ts`        | `erase(db, customerId, { key, clock })`               |

### Classifying columns

A policy has `rules`, a `default` class and a `personKey` column name. Each rule's `pattern` is
`<table>.<column>`: the table part is a table name or `*` (any table); the column part is a column
name that may hold `*` wildcards, each matching any run of characters (including none). Names match
case-insensitively. A pattern without exactly one `.`, with an empty part, or with `*` mixed into a
table name (`cust*.email`) throws `bad pattern <pattern>`.

When several rules match a column, the **most specific** one wins:

1. a rule naming the table beats a `*` table;
2. then a column part without `*` beats one with `*`;
3. then the column part with more non-`*` characters wins;
4. still tied: the stricter class wins (`direct` beats `quasi` beats `none`), so a tie is never
   resolved in the less safe direction.

No matching rule: the policy's `default`, with `rule: null`. `classifyColumns(db, policy)` returns
one `{ table, column, class, rule }` for every column of every table (skip SQLite's own `sqlite_*`
tables): tables in code-unit order of their names, columns in table order. `rule` is the winning
rule's pattern.

### Pseudonymising

`pseudonymise(value, key)` is the lower-case hex HMAC-SHA256 (`node:crypto`) of `String(value)`
(UTF-8) under `key`. The same value and key always give the same token, so tokens still join across
tables, but nobody without the key can reverse or recompute them. `42` and `"42"` give the same
token. A key shorter than 16 bytes throws `the key must be at least 16 bytes`. Never write the key
into the database.

### Masked views

`maskRows(db, table, role, { policy, key })` returns every row of the table in `rowid` order, as
plain objects with the table's columns. It **only reads**: it never changes, adds or drops anything
in the database. An unknown role throws `unknown role <role>`; a table that doesn't exist throws
`unknown table <table>` (check the name before it goes anywhere near SQL).

- **support** sees every value as stored.
- **analyst** sees each value by its column (NULL always stays NULL):
  - the `personKey` column (whatever its class): `pseudonymise(value, key)`;
  - `direct` columns: a column whose name contains `email` gets `maskEmail`, one containing
    `phone` gets `maskPhone`, and any other direct column becomes `"[redacted]"`;
  - `quasi` columns: `generalise`;
  - `none` columns: as stored.

The masks:

- `maskEmail`: trim and lower-case. With exactly one `@` and non-empty parts on both sides, keep the
  first character of the local part, then `***@` and the domain (`a***@example.com`). Otherwise
  `"[redacted]"`.
- `maskPhone`: every digit except the last three becomes `*`; spaces, `+` and other characters stay
  (`07700 900101` is `***** ***101`).
- `generalise`: a number goes down to a multiple of 10 (`Math.floor(n / 10) * 10`, so 1988 is
  1980); text is trimmed and keeps the part before its first space (`SW1A 1AA` is `SW1A`).

### Derived tables

`refreshDerived(db, key)` rebuilds both derived tables from scratch, in one transaction:

- `customer_summary`: one row per customer: `customer_token` (`pseudonymise(customer_id, key)`), the
  customer's `country`, `order_count` and `total_cents` (sum of `amount_cents`; 0 and 0 for a
  customer with no orders). Orders without a customer count nowhere.
- `country_sales`: one row per country that has customers: `customers`, `orders` and
  `revenue_cents`, the totals of `customer_summary` for that country.

### Erasure

`erase(db, customerId, { key, clock })` forgets one person. The rules:

1. Throw `unknown customer <id>` if there's no such customer (nothing changes, no audit row).
2. **orders** are kept, because finance must keep its records, but anonymised: `customer_id` and
   `ship_postcode` become NULL; `amount_cents` and `placed_at` stay.
3. **support_tickets** are deleted (free text can hold anything) when their `customer_id` is the
   person's, **or** their `contact_email` equals the person's email after trimming and
   lower-casing (a ticket opened as a guest is still theirs).
4. **customer_summary**: delete the row whose `customer_token` is the person's token.
5. **country_sales**: remove the person's **contribution** from their country's row; don't rebuild
   the table, because other rows may hold history the sources no longer have. The contribution is
   one customer, plus the number and total of their orders in `orders` at the time of erasure.
   Subtract it. If all three numbers are then 0, delete the row. If their country has no row,
   there's nothing to adjust.
6. **customers**: delete the row.
7. **erasure_log**: insert one row with `customer_id`, `erased_at` (`clock().toISOString()`) and
   `details`, the `JSON.stringify` of the rows object below. Never write personal data, the token
   or the key into it.

Everything happens in **one transaction**: if any step fails, nothing changes at all (no partial
erasure and no audit row), and the error is thrown. Rows other than the person's stay exactly as
they were, in every table.

It returns `{ customerId, erasedAt, rows }`, where `rows` counts the rows each table changed
(deleted or updated), with the keys in this order: `customers`, `orders`, `support_tickets`,
`customer_summary`, `country_sales`.

After an erasure, no table or column holds the person's name, email, phone number, postcode or
token.

## Constraints

- Work in `src/classify.ts`, `src/pseudonymise.ts`, `src/mask.ts`, `src/derived.ts` and
  `src/erase.ts`. Don't change `src/shop.ts`, `src/policy.ts`, the data, or the exported names and
  types.
- Masked views only read: they return new rows and never alter, add or drop anything in the
  database.
- Pseudonyms are HMAC-SHA256 under the injected key; no plain hashes, no randomness, and the key
  never lands in the database.
- An erasure is one transaction: all of it happens, or none of it does.
- Use the built-in `node:sqlite` and `node:crypto` and plain TypeScript, no extra packages, and no
  real clock: erasure time comes from the injected `clock`.
- Don't write answers in for particular rows: EngiTrail checks the rules on other tables and data.

## Done means

- Every column gets the class of its most specific matching rule, with the stated precedence and
  order, and bad patterns are rejected.
- Tokens are keyed, stable and join across tables; short keys are rejected.
- Analysts see masked, generalised and pseudonymised values by class; support sees everything; the
  database is never changed by a view.
- The derived tables are rebuilt exactly as stated.
- An erasure removes or anonymises the person everywhere, adjusts the aggregates by their
  contribution, leaves everyone else alone, writes an audit row without personal data, and is
  all-or-nothing.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the modules
npm run typecheck
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
