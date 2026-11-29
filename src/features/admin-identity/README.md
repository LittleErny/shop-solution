# admin-identity

Scope: Accounts, authentication, roles and permissions, and the staff back office. Products and offers belong to Marketplace; back-office product and moderation screens use Marketplace's interface.

Status: Better Auth foundation is wired through src/server/auth.ts, src/server/db.ts and /api/auth/[...all]. Read docs/tech-stack.md for the handoff. The server-side permission check, the first permission catalogue and customer provisioning (`getOrCreateCustomer`) are in place. Login UI, granting roles to users, SSO and 2FA follow.

Read ../../../docs/architecture.md and ../../../docs/coding-conventions.md.

See the [shared authentication guide](../../../docs/authentication.md) for the proposed Better Auth setup, permission contract, and migration plan for external Identity consumers.

## Folder responsibilities

- components: feature UI.
- hooks: client React hooks, only when needed.
- server/actions: thin server entry points; authenticate, authorize and validate input.
- server/services: business rules and workflows.
- server/queries: read use cases; use repositories where useful.
- server/repositories: feature-owned persistence access.
- schemas: Zod input validation.
- types: feature-specific types.
- utils: pure helpers.
- tests: meaningful feature tests.

## Integration contract

Consumers import `index.ts` (client-safe types and `shopPermissions`) or `server/index.ts` (server only).

| Operation                                  | Result                                                                                                               | Use                                                                                |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `readShopActor(headers)`                   | `authenticated` with `{ userId, emailVerified }`, `anonymous` (missing, expired or revoked session) or `unavailable` | Who is signed in. Never returns the session token.                                 |
| `checkShopPermission(headers, permission)` | `allowed` with the actor, `unauthenticated`, `forbidden` or `unavailable`                                            | Server-side check before a protected page, action or API. Map to 401, 403 and 503. |
| `getOrCreateCustomer(userId)`              | `{ customerId, userId }`; throws on database errors                                                                  | The user's `Customer` row, created empty on first customer use. Map errors to 503. |

```ts
import { headers } from "next/headers";
import { checkShopPermission } from "@/features/admin-identity/server";

const result = await checkShopPermission(await headers(), "offers:approve");
if (result.kind !== "allowed") return deny(result.kind);
```

Rules: check permissions, never role names. The session is re-read on every call without the cookie cache, so a revoked session or a removed role takes effect on the next request. The user ID comes only from the session. An unknown permission name is `forbidden`. Resource rules (own seller via `SellerMember`, own order via `Customer`) stay in the calling feature.

### Customer provisioning

Admin & Identity creates the empty `Customer` row; CRM owns and fills its profile, addresses and contacts. Storefront calls `getOrCreateCustomer` on first cart use (and checkout) to get the `customerId` that `Cart` and `Order` require.

- Pass the user ID from `readShopActor`, never one from request input, a form field or a header.
- Concurrent first calls create exactly one row and all return it (unique `Customer.userId`; a lost insert race re-reads the winner's row).
- An existing row is returned unchanged; CRM fields are never overwritten.

```ts
const actor = await readShopActor(await headers());
if (actor.kind !== "authenticated") return deny(actor.kind);
const { customerId } = await getOrCreateCustomer(actor.actor.userId);
```

### Permission catalogue

Migration `20261129120000_admin_identity_permission_catalog` inserts these rows; [`types/shop-permission.ts`](types/shop-permission.ts) lists the same names and a test keeps both in sync. New permissions need a new migration and Admin & Identity review.

| Role            | Permissions                                                                             |
| --------------- | --------------------------------------------------------------------------------------- |
| `admin`         | `users:read`, `roles:read`, `roles:assign`                                              |
| `auditor`       | `users:read`, `roles:read`                                                              |
| `moderator`     | `offers:approve`, `offers:block`, `sellers:verify`, `sellers:suspend`, `products:write` |
| `support_agent` | `customers:read`, `customer_notes:write`                                                |

Seller access is not a role: it comes from `SellerMember`. Logistics and Marketing permissions are added once their names are agreed.

### External Identity adapter (transition)

`readIdentitySession(request)` and `checkIdentityPermission(request, permission)` forward only the external `erp_access_token` cookie to `ADMIN_IDENTITY_API_URL` (`GET /auth/session`, `GET /auth/check`). They stay until each consumer has switched to `checkShopPermission`.

## Verification

`pnpm test` runs `tests/shop-actor.test.ts` (anonymous, revoked session, no grant, grant, removed grant, forged user ID, unknown permission, store failure), `tests/permission-catalog.test.ts` and `tests/customer-provisioning.test.ts` (create, existing row, lost race, database error). `tests/customer-provisioning.db.test.ts` checks the same rules and 20 concurrent first calls against a disposable PostgreSQL; see the file header for the Docker command and `ADMIN_IDENTITY_TEST_DATABASE_URL`. Apply the migration to a disposable database with `pnpm db:deploy`.

## Ownership

The matching class team owns this area. GitHub handles and reviewers will be assigned after class agreement.

## Local moderation demo

Start the separate Admin & Identity service before opening its [Admin panel](http://localhost:8000/admin/) or [API explorer](http://localhost:8000/docs). These local addresses are for the Search integration demo. See the [moderation flow draft](../../../docs/search-recommendations/exercises/cross-module-flow/flow.md) and the [Search API contract](../../../docs/search-recommendations/API-CONTRACT.md) for the handoff.
