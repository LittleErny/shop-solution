# Storefront

## Scope and status

Shop navigation, product presentation, cart UI, UI-only checkout preview, and storefront auth pages (`/login`, `/signup`, `/register`).

- **Owned routes (`src/app/(storefront)/` and `src/app/(auth)/`):** Home (`/`), product listing (`/products`), product detail (`/products/[productId]`), cart (`/cart`), checkout preview (`/checkout`), wishlist (`/wishlist`), info pages (`/info/[slug]`), discount preview (`/discount-preview`), login (`/login`), and signup (`/signup`, `/register`).
- **Boundaries respected:** Checkout in this PR is UI-only/stubbed and does not write to `Order` or `Payment` tables; order placement, payment processing, and inventory write authority remain unassigned per the [team directory](../../../docs/team-ownership.md). Session, permission, and customer-provisioning logic belong to [Admin & Identity](../admin-identity/README.md).
- **Auth integration:** `/login` and `/signup` (`/register`) use `signInWithEmail`, `signUpWithEmail`, and `safeReturnPath` from `@/features/admin-identity` (Better Auth, PR #40). `Header`, `DiscountCodeBox`, `RequireAuth`, and `/checkout` read live sessions via `authClient.useSession()`.
- **Related products:** the product page asks Search & Recommendations for similar catalog offers (`GET /api/v1/recommendations/similar`). Ranking stays in that feature and reads the shared shop database. `NEXT_PUBLIC_RELATED_PRODUCTS_SOURCE=mock` is a local preview override and is ignored in production.
- **Cart persistence:** Guest carts stay in browser `localStorage` (`cart-store.ts`). For signed-in customers, `CartSync` and `/api/v1/storefront/cart` (`GET` / `PUT`) call `readShopActor(headers)` + `getOrCreateCustomer(actor.userId)` from `@/features/admin-identity/server` to provision the `Customer` row on first cart use and persist active `Cart` / `CartItem` rows in PostgreSQL (for valid `OfferItem`s).

The account menu now links **Support** to CRM's `/account/support`, using the
same native session. This does not implement checkout persistence or purchase
attempts; order-question validation still needs the owner service.

## Integration contract

- **Client-safe entry point:** `src/features/storefront/index.ts`
- **Server-only entry point:** `src/features/storefront/server/index.ts` (uses `server-only`; exports `getCartHandler`, `syncCartHandler`, `loadCustomerCart`, `syncCustomerCart`)
- **HTTP endpoints:** `GET /api/v1/storefront/cart`, `PUT /api/v1/storefront/cart` (authenticated customer only; `401` when anonymous, `503` when unavailable)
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
