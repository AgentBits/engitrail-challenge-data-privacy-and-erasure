-- A small copy of the shop's database. Every person, email, phone and address here is made up.
-- Phones are in the UK's reserved drama range; money is in integer cents; times are UTC.

-- Source tables.
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  postcode TEXT,
  birth_year INTEGER,
  country TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  amount_cents INTEGER NOT NULL,
  placed_at TEXT NOT NULL,
  ship_postcode TEXT
);

CREATE TABLE support_tickets (
  ticket_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  contact_email TEXT,
  subject TEXT NOT NULL,
  body TEXT,
  opened_at TEXT NOT NULL
);

-- Derived tables, filled by refreshDerived (src/derived.ts).
CREATE TABLE customer_summary (
  customer_token TEXT PRIMARY KEY,
  country TEXT NOT NULL,
  order_count INTEGER NOT NULL,
  total_cents INTEGER NOT NULL
);

CREATE TABLE country_sales (
  country TEXT PRIMARY KEY,
  customers INTEGER NOT NULL,
  orders INTEGER NOT NULL,
  revenue_cents INTEGER NOT NULL
);

-- One row per erasure, written by erase (src/erase.ts). It must never hold personal data.
CREATE TABLE erasure_log (
  erasure_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  erased_at TEXT NOT NULL,
  details TEXT NOT NULL
);

INSERT INTO customers (customer_id, full_name, email, phone, postcode, birth_year, country, created_at) VALUES
  (1, 'Ana Lima', 'ana.lima@example.com', '07700 900101', 'SW1A 1AA', 1988, 'GB', '2026-03-02T09:00:00Z'),
  (2, 'Ben Carter', 'ben.carter@example.com', '07700 900102', 'M1 1AE', 1975, 'GB', '2026-03-05T14:20:00Z'),
  (3, 'Chloé Martin', 'chloe.martin@example.com', NULL, 'D02 X285', 1992, 'IE', '2026-04-11T08:45:00Z'),
  (4, 'Dev Patel', 'dev.patel@example.com', '07700 900104', 'B1 1BB', 1969, 'GB', '2026-05-09T17:30:00Z'),
  (5, 'Eve Turner', 'eve.turner@example.com', '+44 7700 900105', NULL, 2001, 'GB', '2026-06-01T10:10:00Z'),
  (6, 'Finn Walsh', 'finn.walsh@example.com', '07700 900106', 'D04 AB12', 1983, 'IE', '2026-07-12T12:00:00Z'),
  (7, 'Grace Okafor', 'grace.okafor@example.com', '07700 900107', 'LS1 4AP', 1995, 'GB', '2026-08-20T16:05:00Z'),
  (8, 'Hana Sato', 'hana.sato@example.com', '07700 900108', '75001', 1979, 'FR', '2026-09-03T07:40:00Z');

INSERT INTO orders (order_id, customer_id, amount_cents, placed_at, ship_postcode) VALUES
  (101, 1, 2599, '2026-03-03T10:00:00Z', 'SW1A 1AA'),
  (102, 1, 4100, '2026-05-14T18:30:00Z', 'SW1A 1AA'),
  (103, 2, 1250, '2026-04-01T09:15:00Z', 'M1 1AE'),
  (104, 3, 8999, '2026-04-12T11:00:00Z', 'D02 X285'),
  (105, 3, 1500, '2026-06-30T13:45:00Z', 'D02 X285'),
  (106, 4, 650, '2026-05-10T08:00:00Z', 'B1 1BB'),
  (107, 5, 3200, '2026-06-02T19:20:00Z', NULL),
  (108, 6, 2750, '2026-07-13T15:00:00Z', 'D04 AB12'),
  (109, 1, 999, '2026-09-21T12:10:00Z', 'SW1A 2AA'),
  (110, 8, 5400, '2026-09-04T09:30:00Z', '75001'),
  (111, NULL, 1800, '2026-09-10T10:00:00Z', NULL),
  (112, 7, 4425, '2026-10-02T17:55:00Z', 'LS1 4AP');

INSERT INTO support_tickets (ticket_id, customer_id, contact_email, subject, body, opened_at) VALUES
  (201, 1, 'ana.lima@example.com', 'Late delivery', 'My parcel to SW1A 1AA is a week late.', '2026-05-20T09:00:00Z'),
  (202, 3, 'chloe.martin@example.com', 'Refund', 'Please refund order 105.', '2026-07-02T10:30:00Z'),
  (203, NULL, ' Ana.Lima@Example.com', 'Guest question', 'Do you ship to Ireland?', '2026-08-01T11:00:00Z'),
  (204, 4, 'dev.patel@example.com', 'Wrong size', NULL, '2026-05-12T14:00:00Z'),
  (205, NULL, 'visitor@example.com', 'Opening hours', 'When does the shop open?', '2026-09-15T08:20:00Z'),
  (206, 7, 'grace.okafor@example.com', 'Invoice', 'Can I get an invoice for order 112?', '2026-10-03T09:10:00Z');
