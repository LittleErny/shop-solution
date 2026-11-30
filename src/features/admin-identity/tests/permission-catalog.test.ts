import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shopPermissions } from "../types/shop-permission";

const directory = new URL("../../../../prisma/migrations/", import.meta.url);
const migrations = readdirSync(directory)
  .filter((name) => /^\d+_.*permission_catalog$/.test(name))
  .sort()
  .map((name) =>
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

  it("uses <resource>:<action> names, no wildcards", () => {
    for (const permission of shopPermissions)
      expect(permission).toMatch(/^[a-z_]+:[a-z_]+$/);
  });
});
