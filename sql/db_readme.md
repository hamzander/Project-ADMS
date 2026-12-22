# Multi-Branch Cinema Management System — Database README

## SQL Execution Order
Run the scripts in Supabase SQL Editor in this exact sequence:

1. `sql/schemas.sql` — Schema creation / setup
2. `sql/tables.sql` — Core tables, primary keys, foreign keys, and constraints
3. `sql/Logic.sql` — Triggers, functions, and transaction/business logic
4. `sql/02_seed.sql` — Sample seed data across branches, movies, shows, and bookings
5. `sql/querires view.sql` — Views and reporting/operational queries

*(Note: Keep the exact filename `querires view.sql` if referencing it in scripts.)*

## Requirement-to-Object Mapping

| Requirement | SQL File | Database Object (Table / View / Function / Trigger) | App Page / Button |
| :--- | :--- | :--- | :--- |
| Schema & namespace setup | `sql/schemas.sql` | *e.g., `cinema` schema* | N/A (setup) |
| Core entities (branches, screens, seats, movies, shows, customers, bookings, payments) | `sql/tables.sql` | *8 core tables* | Movies / Branches / Shows / Booking pages |
| Business rules & transaction integrity | `sql/Logic.sql` | *Triggers / stored functions* | **Book Ticket** / **Cancel Booking** button |
| Initial sample data | `sql/02_seed.sql` | `INSERT` statements into core tables | N/A (initial load) |
| Reporting, analytics & read views | `sql/querires view.sql` | *Views & SELECT queries* | Dashboard / Reports / Schedule pages |
