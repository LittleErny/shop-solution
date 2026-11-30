import "server-only";

// Who may see and create invoices in the shared app.
// - Staff: a Better Auth session whose email is in ACCOUNTING_STAFF_EMAILS. Interim, like
//   Logistics and Marketplace, until Admin & Identity adds accounting:invoices:read and
//   accounting:invoices:write to the permission catalogue; then this becomes
//   checkShopPermission(headers, "accounting:invoices:read").
// - Demo: ACCOUNTING_DEMO_MODE="true" opens the invoice page without a login for the local
//   demo. Ignored when NODE_ENV is "production", so a deployment can never be left open.
// Never trust a browser-supplied role: the decision is made here, on the server.

type Env = Record<string, string | undefined>;

export type StaffCheck =
  { ok: true; mode: "staff" | "demo" } | { ok: false; status: 401 | 403 | 503 };

export function isDemoMode(env: Env = process.env): boolean {
  return env.ACCOUNTING_DEMO_MODE === "true" && env.NODE_ENV !== "production";
}

export function staffEmails(env: Env = process.env): string[] {
  return (env.ACCOUNTING_STAFF_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export async function checkAccountingStaff(
  headers: Headers,
  env: Env = process.env,
): Promise<StaffCheck> {
  if (isDemoMode(env)) return { ok: true, mode: "demo" };
  let session;
  try {
    // Loaded on first use: Better Auth needs BETTER_AUTH_SECRET and the database.
    const { auth } = await import("@/server/auth");
    session = await auth.api.getSession({
      headers,
      query: { disableCookieCache: true },
    });
  } catch {
    return { ok: false, status: 503 };
  }
  if (!session) return { ok: false, status: 401 };
  return staffEmails(env).includes(session.user.email.toLowerCase())
    ? { ok: true, mode: "staff" }
    : { ok: false, status: 403 };
}
