# Storefront

## Scope and status

Shop navigation, product presentation, cart UI, and UI-only checkout preview.

- **Owned routes (`src/app/(storefront)/`):** Home (`/`), product listing (`/products`), product detail (`/products/[productId]`), cart (`/cart`), checkout preview (`/checkout`), wishlist (`/wishlist`), info pages (`/info/[slug]`), and discount preview (`/discount-preview`).
- **Boundaries respected:** Checkout in this PR is UI-only/stubbed and does not write to `Order` or `Payment` tables; order placement, payment processing, and inventory write authority remain unassigned per the [team directory](../../../docs/team-ownership.md). Authentication and customer provisioning belong to [Admin & Identity](../admin-identity/README.md); Storefront `/login` and `/signup` pages follow in a stacked PR.
- **Session display:** `Header`, `DiscountCodeBox`, and `/checkout` read live Better Auth sessions via `authClient.useSession()` from `@/features/admin-identity`.
- **Current data source:** Uses local fixture data under `src/features/storefront/data/` while catalog, pricing, and search contracts are wired to canonical PostgreSQL tables and cross-feature services.

## Integration contract

- **Client-safe entry point:** `src/features/storefront/index.ts`
- **Server-only entry point:** `src/features/storefront/server/index.ts` (uses `server-only`)
- **Shared assets:** `public/assets/` and `public/Layouts/`

See the [feature guide](../../../docs/feature-guide.md) and [feature README template](../../../docs/templates/feature-readme.md) for conventions.

## Verification

```sh
pnpm docs:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```
