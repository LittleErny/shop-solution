import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shopPermissions } from "../types/shop-permission";

const directory = new URL("../../../../prisma/migrations/", import.meta.url);
// List catalogue migrations in the order they apply.
const migrations = [
  "20261129120000_admin_identity_permission_catalog",
  "20261130120000_accounting_permissions",
  "20261130171000_crm_permission_catalog",
].map((name) =>
  readFileSync(new URL(`${name}/migration.sql`, directory), "utf8"),
);

function sections(table: string) {
  return migrations.flatMap((migration) => {
    const start = migration.indexOf(`INSERT INTO "${table}"`);
    return start < 0
      ? []
      : [migration.slice(start, migration.indexOf("ON CONFLICT", start))];
  });
}

function grants() {
  return sections("role_permission").flatMap((section) =>
    [...section.matchAll(/\('([^']+)', '([^']+)'\)/g)].map((match) => ({
      role: match[1],
      permission: match[2],
    })),
  );
}

describe("permission catalogue", () => {
  it("lists exactly the permissions the forward migrations insert", () => {
    const inserted = sections("permission").flatMap((section) =>
      [...section.matchAll(/\('([^']+)'\)/g)].map((match) => match[1]),
    );
    expect(inserted).toEqual([...shopPermissions]);
    expect(new Set(inserted).size).toBe(inserted.length);
  });

  it("grants roles only permissions from the catalogue", () => {
    expect(grants().length).toBeGreaterThan(0);
    for (const grant of grants())
      expect(shopPermissions).toContain(grant.permission);
  });

  it("extends support_agent without removing its note permission", () => {
    expect(
      grants()
        .filter((grant) => grant.role === "support_agent")
        .map((grant) => grant.permission),
    ).toEqual([
      "customers:read",
      "customer_notes:write",
      "tickets:read",
      "tickets:write",
      "tickets:reply",
    ]);
    for (const grant of grants().filter((grant) =>
      grant.permission.startsWith("tickets:"),
    ))
      expect(grant.role).toBe("support_agent");
  });

  it("gives the accountant role exactly invoices:read and invoices:write", () => {
    expect(
      grants()
        .filter((grant) => grant.role === "accountant")
        .map((grant) => grant.permission),
    ).toEqual(["invoices:read", "invoices:write"]);
  });

  it("uses <resource>:<action> names, no wildcards", () => {
    for (const permission of shopPermissions)
      expect(permission).toMatch(/^[a-z_]+:[a-z_]+$/);
  });
});
