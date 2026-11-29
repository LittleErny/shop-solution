// Error mapping of the identity HTTP API for cases a real database cannot
// produce on demand (identity store down). The rules themselves are covered
// against PostgreSQL in identity-api.db.test.ts.
import { beforeEach, describe, expect, it, vi } from "vitest";

const readShopActor = vi.fn();
const checkShopPermission = vi.fn();
vi.mock("../server/services/shop-actor", () => ({
  readShopActor,
  checkShopPermission,
}));

const { handleCheckRequest, handleSessionRequest } =
  await import("../server/actions/identity-api");

const request = (path: string) => new Request(`http://localhost:3000${path}`);

beforeEach(() => {
  readShopActor.mockReset();
  checkShopPermission.mockReset();
});

describe("identity HTTP API error mapping", () => {
  it("answers 503 when the identity store is unavailable", async () => {
    readShopActor.mockResolvedValue({ kind: "unavailable" });
    const session = await handleSessionRequest(
      request("/api/v1/identity/session"),
    );
    expect(session.status).toBe(503);
    expect((await session.json()).error.code).toBe("IDENTITY_UNAVAILABLE");

    checkShopPermission.mockResolvedValue({ kind: "unavailable" });
    const check = await handleCheckRequest(
      request("/api/v1/identity/check?permission=users:read"),
    );
    expect(check.status).toBe(503);
  });

  it("rejects a blank or oversized permission before checking", async () => {
    for (const value of ["", "%20%20", "a".repeat(101)]) {
      const response = await handleCheckRequest(
        request(`/api/v1/identity/check?permission=${value}`),
      );
      expect(response.status).toBe(400);
    }
    expect(checkShopPermission).not.toHaveBeenCalled();
  });

  it("passes the caller's headers to the permission check", async () => {
    checkShopPermission.mockResolvedValue({ kind: "forbidden" });
    const incoming = new Request(
      "http://localhost:3000/api/v1/identity/check?permission=users:read",
      { headers: { cookie: "better-auth.session_token=abc" } },
    );
    const response = await handleCheckRequest(incoming);
    expect(response.status).toBe(403);
    expect(checkShopPermission).toHaveBeenCalledWith(
      incoming.headers,
      "users:read",
    );
  });
});

describe("identity contract (api/openapi.yaml)", async () => {
  const { contract, conformsToContract } = await import("./identity-contract");

  it("has version 1.0.0 and documents every endpoint", () => {
    expect(contract.info.version).toBe("1.0.0");
    expect(Object.keys(contract.paths)).toEqual([
      "/api/v1/identity/session",
      "/api/v1/identity/check",
      "/api/v1/identity/reset",
    ]);
  });

  it("documents the 503 the session endpoint returns", async () => {
    readShopActor.mockResolvedValue({ kind: "unavailable" });
    const response = await handleSessionRequest(
      request("/api/v1/identity/session"),
    );
    await expect(
      conformsToContract("/api/v1/identity/session", "get", response),
    ).resolves.toBeDefined();
  });

  it("rejects a response that is not in the contract", async () => {
    await expect(
      conformsToContract(
        "/api/v1/identity/session",
        "get",
        Response.json({ data: { userId: "u1" } }),
      ),
    ).rejects.toThrow("emailVerified: missing");
    await expect(
      conformsToContract(
        "/api/v1/identity/session",
        "get",
        Response.json({}, { status: 418 }),
      ),
    ).rejects.toThrow("status 418 is not in the contract");
  });
});
