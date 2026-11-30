import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
vi.mock("@/server/auth", () => ({ auth: { api: { getSession } } }));

const { checkAccountingStaff, isDemoMode, staffEmails } =
  await import("../server/session");

const headers = new Headers({ cookie: "better-auth.session_token=abc" });
const staffEnv = {
  ACCOUNTING_STAFF_EMAILS: " Lea@Shop.test , mo@shop.test ",
  NODE_ENV: "development",
};

beforeEach(() => {
  getSession.mockReset();
});

describe("who may work with invoices", () => {
  it("lets a signed-in staff email in, case-insensitively", async () => {
    getSession.mockResolvedValue({ user: { email: "lea@shop.test" } });
    expect(await checkAccountingStaff(headers, staffEnv)).toEqual({
      ok: true,
      mode: "staff",
    });
    expect(getSession).toHaveBeenCalledWith({
      headers,
      query: { disableCookieCache: true },
    });
  });

  it("answers 401 without a session and 403 for other accounts", async () => {
    getSession.mockResolvedValue(null);
    expect(await checkAccountingStaff(headers, staffEnv)).toEqual({
      ok: false,
      status: 401,
    });
    getSession.mockResolvedValue({ user: { email: "customer@shop.test" } });
    expect(await checkAccountingStaff(headers, staffEnv)).toEqual({
      ok: false,
      status: 403,
    });
  });

  it("lets nobody in when no staff is configured", async () => {
    getSession.mockResolvedValue({ user: { email: "lea@shop.test" } });
    expect(
      await checkAccountingStaff(headers, { NODE_ENV: "development" }),
    ).toEqual({ ok: false, status: 403 });
  });

  it("answers 503 when the login cannot be checked", async () => {
    getSession.mockImplementation(async () => {
      throw new Error("database down");
    });
    expect(await checkAccountingStaff(headers, staffEnv)).toEqual({
      ok: false,
      status: 503,
    });
  });

  it("opens the page in demo mode, but never in production", async () => {
    expect(
      await checkAccountingStaff(headers, {
        ACCOUNTING_DEMO_MODE: "true",
        NODE_ENV: "development",
      }),
    ).toEqual({ ok: true, mode: "demo" });
    expect(getSession).not.toHaveBeenCalled();

    getSession.mockResolvedValue(null);
    expect(
      await checkAccountingStaff(headers, {
        ACCOUNTING_DEMO_MODE: "true",
        NODE_ENV: "production",
      }),
    ).toEqual({ ok: false, status: 401 });
  });

  it("reads the demo switch and the staff list strictly", () => {
    expect(isDemoMode({ ACCOUNTING_DEMO_MODE: "TRUE" })).toBe(false);
    expect(isDemoMode({ ACCOUNTING_DEMO_MODE: "1" })).toBe(false);
    expect(staffEmails(staffEnv)).toEqual(["lea@shop.test", "mo@shop.test"]);
    expect(staffEmails({})).toEqual([]);
  });
});
