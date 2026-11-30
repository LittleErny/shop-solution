# Shared-repo PR: title and description (paste into GitHub)

- **Branch:** `feat/accounting/week8-contract` in the local clone of `rohit4242/shop-solution`, based on `main` (`2746966`, 30 Nov). Nothing is committed yet.
- **Files:** every file is listed in `pr-files.md` (next to this file), together with what must stay out.
- **Title:** `feat(accounting): invoices in the shared app, paid-order hand-over, contract 0.5.0`

Paste everything below the line as the PR description.

---

## Change

Accounting runs inside the shared Next.js app, as agreed with the repo owner. Storefront owns checkout, orders and payments; once a payment is confirmed it hands the paid order to Accounting, which creates the invoice and books the payment in one step (story steps f, k, o).

- **Invoice workspace** `/accounting/invoices`, built with the shared UI components and theme (`DESIGN.md`):
  - receive a paid order (demo mode plays Storefront's part);
  - list and filter invoices by order;
  - invoice detail: lines with discount and VAT per line, totals, the confirmed payment reference, Marketplace seller payouts, shipment state.
- **Hand-over for Storefront:**
  - `createInvoiceForPaidOrder(paidOrder)` from `@/features/accounting/server`, also served as `POST /api/v1/accounting/invoices`, plus reads for step o and CRM.
  - Field names follow the shared Prisma schema (`Order`, `OrderLine`, `OrderDiscountAllocation`, `Payment`).
  - Contract: `src/features/accounting/contract/openapi.yaml` 1.0.0.
- **Docs:**
  - `/docs/accounting`: what `POST /invoices` expects, with an example (order ID, lines, totals, confirmed payment reference), results, VAT rules, errors, how to run it;
  - an Accounting card on the shared `/docs` page, following the other teams' pattern.
- **Accounting service** (Python, `src/features/accounting/api/`, set up like the Logistics API): computes and stores the invoices. Contract `api/stufe4/openapi.yaml` **0.5.0**, additions only:
  - the confirmed `payment` and the order `totals` on `POST /invoices`;
  - shared `Payment.id` cuids;
  - line descriptions;
  - `ACCOUNTING_AUTH_MODE=token`, so only the app's server may call it.
- **Course records** of weeks 4 to 8: `api/docs/`, `api/specs/`.

## Ownership and integration

- **Owning team:** Accounting. Two shared files get an Accounting section each:
  - `.env.example`: `ACCOUNTING_*` placeholders;
  - `src/app/docs/page.tsx`: the Accounting card.
- **Affected teams:**

  | Team             | What changes for them                                                                                                                        |
  | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
  | Storefront       | Calls `createInvoiceForPaidOrder` after a payment is confirmed, with VAT per line after the discount (rounded half up), so the totals match. |
  | Marketing        | Nothing: the stored discount allocations are taken as they are.                                                                              |
  | Marketplace      | Optional: a `Seller` rate field, so checkout can send `commissionBasisPoints`.                                                               |
  | CRM, Analytics   | Can read invoices with `getInvoice`, `listInvoices`.                                                                                         |
  | Admin & Identity | Asked to add `accounting:invoices:read` / `write`. Until then `ACCOUNTING_STAFF_EMAILS`, like Logistics and Marketplace.                     |
  | Logistics        | Nothing: `POST /shipments` is unchanged.                                                                                                     |

## Database impact

None: no migration, no schema change. The service keeps invoices in memory. The paid order already uses the canonical names; the README maps every field to `Invoice`, `InvoiceLine`, `Payment`, `OrderLine` and `OrderDiscountAllocation`.

## UI

- **Task:** see the paid order arrive, check the invoice (VAT per line, discount, payment reference, payouts), and find the invoice of an order.
- **Shared components:** `ProjectHeader`, `Card`, `Button`, `Input`, `Label`.
- **Checked** at 1280 px and 375 px wide (no horizontal page scroll; tables scroll in their own region) and with the service stopped (alert "The Accounting service is not reachable").
- **States:**
  - loading: server-rendered;
  - empty: "No invoices yet", and "This order has no invoice" for step l;
  - errors (`role="alert"`) and the result of the demo button (`role="status"`);
  - permissions: 401, 403, 503 messages.
- **Keyboard:** demo button, order filter, invoice links, scrollable table regions (focusable, visible focus).

## Verification

| Command                                                  | Result                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm test` (`src/features/accounting/tests`)            | **59 passed**                                                          |
| `tsc --noEmit`, `eslint`                                 | pass                                                                   |
| `prettier --check`, `scripts/check-docs.ts`              | pass                                                                   |
| `python -m pytest` (from `src/features/accounting/api/`) | **259 passed**, 19 skipped (the skipped ones need running services)    |
| `python -m pytest frontend/tests`                        | **33 passed** (Playwright, week 6 pages)                               |
| `ERP_SYSTEM_TESTS=1 python -m pytest tests/system`       | **5 passed**: steps f, k, l, o, and the story in order                 |
| Contract check                                           | both OpenAPI files valid (`openapi-spec-validator`)                    |
| Browser, `next dev` with demo mode and the service       | paid order → invoice 78.89 EUR, VAT 10.72, payout 17.59, as documented |

- **Not in CI:** CI runs no Accounting Python tests yet. Adding a job is a separate change to `.github/workflows/ci.yml`.
- **Local Node:** 23.3 (Prisma's install script wants 22 or 24; `prisma generate` and the checks above ran fine).

## Review checklist

- [x] Feature boundaries respected: Accounting's folder, its pages and routes, plus one section each in `.env.example` and the docs hub
- [x] Authorization and input validation addressed (staff check, service token, Zod at the boundary, negative tests)
- [x] Ran the docs check and updated the affected docs and tests
- [ ] Requested review from two people in different groups outside the author's group
- [x] No secrets committed (`.env` stays local; `tests/test_no_secrets.py` passes)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
