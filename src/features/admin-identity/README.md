# admin-identity

Scope: Accounts, authentication, roles and permissions, and the staff back office. Products and offers belong to Marketplace; back-office product and moderation screens use Marketplace's interface.

Status: Better Auth foundation is wired through src/server/auth.ts, src/server/db.ts and /api/auth/[...all]. Read docs/tech-stack.md for the handoff. The server-side permission check, the first permission catalogue and the sign-in helpers for Storefront's login pages are in place. Granting roles to users, email verification, password reset, SSO and 2FA follow.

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

| Operation                                  | Result                                                                                                               | Use                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `readShopActor(headers)`                   | `authenticated` with `{ userId, emailVerified }`, `anonymous` (missing, expired or revoked session) or `unavailable` | Who is signed in. Never returns the session token.                                       |
| `checkShopPermission(headers, permission)` | `allowed` with the actor, `unauthenticated`, `forbidden` or `unavailable`                                            | Server-side check before a protected page, action or API. Map to 401, 403 and 503.       |
| `resolveShopCustomer(headers)`             | `authenticated` with `{ actor, customerId: string \| null }`, `anonymous` or `unavailable`                           | Read-only canonical user/customer binding for CRM self-access; never creates a customer. |

```ts
import { headers } from "next/headers";
import { checkShopPermission } from "@/features/admin-identity/server";

const result = await checkShopPermission(await headers(), "offers:approve");
if (result.kind !== "allowed") return deny(result.kind);
```

Rules: check permissions, never role names. The session is re-read on every call without the cookie cache, so a revoked session or a removed role takes effect on the next request. The user ID comes only from the session. An unknown permission name is `forbidden`. Resource rules (own seller via `SellerMember`, own order via `Customer`) stay in the calling feature.

### CRM binding and permission review candidate

`resolveShopCustomer` reads only `Customer.id` using the server-verified
`User.id`. A missing binding returns `customerId: null`; it never provisions a
Customer, infers identity from email or accepts a browser-supplied user ID.
CRM retains responsibility for resource access and profile content.

The read-only binding export and ticket catalogue/grants are a local CRM
integration proposal. **Admin & Identity and affected-owner review is required
before merge**, together with the shared cross-group review policy. Existing
roles and grants are retained; no user is assigned a role by this migration.

### Sign-in helpers for Storefront's login pages

Agreed with Storefront on 2026-11-29: **Storefront owns the shared `/login` and `/signup` pages.** There is one login page for everyone, staff included. Admin & Identity provides the parts without their own page, all exported from `@/features/admin-identity` (client-safe):

| Export                                          | Use                                                                                                                                                                                                                                     |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `safeReturnPath(value, fallback = "/")`         | Validate `?next=` on the server before using it. Keeps internal paths only; absolute URLs, `//host`, `\host`, control characters and non-strings fall back to `/`.                                                                      |
| `signInWithEmail(values, returnPath)`           | Call from the login form's submit handler with the form values. Calls `authClient.signIn.email`. Returns `redirect` (navigate to `to`), `invalid` (show `fieldErrors` next to the fields) or `error` (show `message` on the form).      |
| `signUpWithEmail(values, returnPath)`           | Same for signup (`name`, `email`, `password`). Every failure except field rules returns the same `authMessages.signUpFailed` text, so the form does not reveal whether an email is registered.                                          |
| `signInSchema`, `signUpSchema`, password limits | Zod rules the helpers apply (email format, password 8 to 128 characters, name 1 to 100 characters). Better Auth validates again on the server.                                                                                          |
| `SignOutButton`                                 | Client component. Ends the Better Auth session, opens `redirectTo` (internal path, default `/`) and refreshes server data. Accepts the shared `Button` props.                                                                           |
| `AccountNav`                                    | Header control: "Sign in" (to `/login?next=<current page>`) for visitors, `SignOutButton` when signed in. Display only; reads the session in the browser so pages stay static. Pass it as `<ProjectHeader account={<AccountNav />} />`. |
| `withReturnPath(href, path)`                    | `/login` or `/signup` link that keeps a validated return path, e.g. `/login?next=%2Fcart`.                                                                                                                                              |

Rules for the pages: use `authClient` (through the helpers above), validate `?next=` with `safeReturnPath`, keep signup failures generic, keep password fields masked with `autocomplete="current-password"` / `"new-password"`.

```tsx
// Storefront's /login page (Server Component) and its client form
const returnPath = safeReturnPath((await searchParams).next);
// in the form's onSubmit:
const outcome = await signInWithEmail(
  Object.fromEntries(new FormData(event.currentTarget)),
  returnPath,
);
if (outcome.kind === "redirect") {
  router.replace(outcome.to);
  router.refresh();
}
```

**Follow-up:** `AccountNav` is not placed in any header yet. Its "Sign in" link points to `/login`, which does not exist until Storefront's page is merged. Add it to the headers in a separate PR after that.

Limitation: the form stays generic, but Better Auth's `/api/auth/sign-up/email` still answers `422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` for a known email. Closing that needs `requireEmailVerification` or `autoSignIn: false` and belongs to the email-verification work.

### One account, permissions for staff

- A staff member and a customer use the same kind of account. Staff rights come from roles (`UserRole`); a staff account can also shop as a customer.
- Show dashboard and back-office links by permission with `checkShopPermission` from `@/features/admin-identity/server`, never by role name.
- Marketing has no permission names yet; they are added with a migration once agreed.

### Permission catalogue

Migration `20261129120000_admin_identity_permission_catalog` inserts the original rows. Migration `20261130120000_accounting_permissions` adds the accountant role and invoice permissions. Migration `20261130171000_crm_permission_catalog` adds the three ticket permissions. [`types/shop-permission.ts`](types/shop-permission.ts) lists the cumulative catalogue. Each new permission needs a new migration, an entry in the catalogue test's migration list, and Admin & Identity review. Names follow `<resource>:<action>`.

| Role            | Permissions                                                                                |
| --------------- | ------------------------------------------------------------------------------------------ |
| `admin`         | `users:read`, `roles:read`, `roles:assign`                                                 |
| `auditor`       | `users:read`, `roles:read`                                                                 |
| `moderator`     | `offers:approve`, `offers:block`, `sellers:verify`, `sellers:suspend`, `products:write`    |
| `support_agent` | `customers:read`, `customer_notes:write`, `tickets:read`, `tickets:write`, `tickets:reply` |
| `accountant`    | `invoices:read`, `invoices:write`                                                          |

Seller access comes from `SellerMember`. Staff roles are granted only through an authorized operation and are unavailable at signup. Logistics and Marketing permissions are added once their names are agreed.

### External Identity adapter (transition)

`readIdentitySession(request)` and `checkIdentityPermission(request, permission)` forward only the external `erp_access_token` cookie to `ADMIN_IDENTITY_API_URL` (`GET /auth/session`, `GET /auth/check`). They stay until each consumer has switched to `checkShopPermission`.

## Verification

`pnpm test` runs `tests/shop-actor.test.ts` (anonymous, revoked session, no grant, grant, removed grant, forged user ID, unknown permission, store failure) `tests/permission-catalog.test.ts`, `tests/safe-return-path.test.ts` (allowed paths and open-redirect attempts) and `tests/submit-credentials.test.ts` (redirect, wrong password, generic signup failure, field rules, rate limit, outage, authClient wrappers). The CRM additions also include `tests/shop-customer.test.ts` (canonical binding, no provisioning, forged identity and outages) and CRM native authorization tests. Apply the migrations to a disposable database with `pnpm db:deploy`.

## Ownership

The matching class team owns this area. GitHub handles and reviewers will be assigned after class agreement.

## Local moderation demo

Start the separate Admin & Identity service before opening its [Admin panel](http://localhost:8000/admin/) or [API explorer](http://localhost:8000/docs). These local addresses are for the Search integration demo. See the [moderation flow draft](../../../docs/search-recommendations/exercises/cross-module-flow/flow.md) and the [Search API contract](../../../docs/search-recommendations/API-CONTRACT.md) for the handoff.
