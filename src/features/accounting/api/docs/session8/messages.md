# WhatsApp messages (Accounting, week 8), 30 Nov

Sent on 29 Nov: Rohit, Marketplace, Marketing, Logistics. Storefront wrote first. Rohit and Marketing have answered (see `decisions.md`). Two new messages are left, each to one person, plus two short replies in chats that are already open.

**Order:**

1. Accept Rohit's GitHub invitation, then send reply A.
2. Push the branch and open the PR, then put the PR link into message 1.
3. Send message 1 (Storefront), message 2 (Admin & Identity) and reply B (Marketing).

**Placeholders:** fill in the `[…]` parts.

**Not asked again:** the Admin & Identity port and test user. The shared app now uses its own login (Better Auth), and PR #41 lets us grant a role locally.

---

## 1. Storefront (answer to their message)

```
Hi, Youssef from Accounting. Here's everything for checkout:

Spec: src/features/accounting/contract/openapi.yaml in our PR [PR link]. Once it's merged it's also on /docs/accounting, with a full example order.

How to call us: after the Payment is CONFIRMED, call createInvoiceForPaidOrder(paidOrder) from "@/features/accounting/server" in your server code. No HTTP, no token. The fields are your Order, OrderLine, OrderDiscountAllocation and Payment columns (orderId, lines[], shippingMinor, totals, payment {paymentId, status, amountMinor, provider, providerReference, confirmedAt}). You get the invoice back; 409 = already invoiced (fine after a retry); 503 = we're down, retry later.

What we need from you:
1. VAT per line in cents, after the discount, rounded half up: gross x 19/119 (or 7/107), and taxTotalMinor = the sum of the lines. Your pricing.ts takes VAT once on the subtotal with floats, which can be 1 cent off, and then we reject the order. examplePaidOrder in our PR is a ready test case.
2. Call us only for confirmed payments, never for a failed checkout.
3. Who requests the shipment from Logistics now? In week 7 we agreed Accounting does it after payment: send shippingAddress and we do it. If you'd rather call Logistics yourselves, tell me and we'll leave it out, so it isn't done twice.
```

---

## 2. Admin & Identity ([name])

```
Hi [name], Youssef from Accounting. Thanks for the permission catalogue and /admin/users.

Could you add accounting:invoices:read and accounting:invoices:write to the catalogue, with a staff role that has both (e.g. accountant)? Same naming as docs/authentication.md, staff only, never customers.

Until then our invoice page uses an email allowlist (ACCOUNTING_STAFF_EMAILS), like Logistics and Marketplace, and we switch to checkShopPermission once the names exist. If it helps, I can open the migration PR for you to review.
```

---

## Reply A: Rohit (in your chat)

```
Thanks Rohit, accepted! The other two: [Mamoun's GitHub username], [Mohamed's GitHub username].
Done as you said: invoice page and docs inside the shared app, and POST /invoices documented with an example (order ID, lines, totals, confirmed payment reference). PR follows today.
```

## Reply B: Marketing, Rhythm (in your chat)

```
Thanks Rhythm! 1. Yes: net and VAT come from the discounted line total, per line (53.91 -> VAT 8.61, net 45.30), and we take your stored amounts as they are. 2. Rohit says Storefront builds checkout, orders and payments.
```
