# Storefront

## Scope and status

Shop navigation, product presentation, cart UI, checkout (`/checkout`), account profile (`/account/profile`), and storefront auth pages (`/login`, `/signup`, `/register`).

- **Owned routes (`src/app/(storefront)/` and `src/app/(auth)/`):** Home (`/`), product listing (`/products`), product detail (`/products/[productId]`), cart (`/cart`), checkout (`/checkout`), wishlist (`/wishlist`), account profile (`/account/profile`), info pages (`/info/[slug]`), discount preview (`/discount-preview`), login (`/login`), and signup (`/signup`, `/register`).
- **Boundaries respected:** Signed-in checkout for active catalog `OfferItem`s persists `Order`, `OrderAddress`, `OrderLine`, and `Payment` rows in PostgreSQL via `POST /api/v1/storefront/orders` (using `readShopActor` + `getOrCreateCustomer` and converting the customer's active `Cart`). Guest checkout and sample/mock products still fall back to the client-side preview (`placeOrder` in `mock-api.ts`) because `Order.customerId` and `Order.cartId` are non-nullable in the canonical schema. Order placement, payment processing, and inventory write authority remain subject to cross-team sign-off per the [team directory](../../../docs/team-ownership.md). Session, permission, and customer-provisioning logic belong to [Admin & Identity](../admin-identity/README.md).
- **Auth integration:** `/login` and `/signup` (`/register`) use `signInWithEmail`, `signUpWithEmail`, and `safeReturnPath` from `@/features/admin-identity` (Better Auth, PR #40), and redirect already signed-in users away via `redirectIfAuthenticated` (PR #60). `Header`, `DiscountCodeBox`, `RequireAuth`, and `/checkout` read live sessions via `authClient.useSession()`, and `Header` fetches `GET /api/v1/storefront/workspaces` to show permission-scoped staff dashboard links.
- **Related products:** the product page asks Search & Recommendations for similar catalog offers (`GET /api/v1/recommendations/similar`). Ranking stays in that feature and reads the shared shop database. `NEXT_PUBLIC_RELATED_PRODUCTS_SOURCE=mock` is a local preview override and is ignored in production.
- **Cart persistence:** Guest carts stay in browser `localStorage` (`cart-store.ts`). For signed-in customers, `CartSync` and `/api/v1/storefront/cart` (`GET` / `PUT`) call `readShopActor(headers)` + `getOrCreateCustomer(actor.userId)` from `@/features/admin-identity/server` to provision the `Customer` row on first cart use and persist active `Cart` / `CartItem` rows in PostgreSQL (for valid `OfferItem`s).

The account menu links **Support** to CRM's `/account/support` using the same native session. Purchase attempts and CRM's proposed order-question lookup endpoint (`GET /api/v1/customers/{customerId}/orders`) still require cross-team contract alignment.

## Integration contract

- **Client-safe entry point:** `src/features/storefront/index.ts`
- **Server-only entry point:** `src/features/storefront/server/index.ts` (uses `server-only`; exports `redirectIfAuthenticated`, `getWorkspacesHandler`, `getCartHandler`, `syncCartHandler`, `placeOrderHandler`, `loadCustomerCart`, `syncCustomerCart`, `placeCustomerOrder`)
- **HTTP endpoints:** `GET /api/v1/storefront/workspaces`, `GET /api/v1/storefront/cart`, `PUT /api/v1/storefront/cart`, `POST /api/v1/storefront/orders` (`Cache-Control: no-store`; cart and order endpoints require an authenticated customer and return `401` when anonymous, `503` when unavailable)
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
