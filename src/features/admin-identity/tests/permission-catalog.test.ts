import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shopPermissions } from "../types/shop-permission";
import { staffRoleId, testStaffModules } from "../utils/test-accounts";

const readMigration = (name: string) =>
  readFileSync(
    new URL(
      `../../../../prisma/migrations/${name}/migration.sql`,
      import.meta.url,
    ),
    "utf8",
  );
const migration = readMigration(
  "20261129120000_admin_identity_permission_catalog",
);
const staffRoles = readMigration(
  "20261130090000_admin_identity_module_staff_roles",
);

function section(table: string, sql = migration) {
  const start = sql.indexOf(`INSERT INTO "${table}"`);
  return sql.slice(start, sql.indexOf("ON CONFLICT", start));
}

describe("permission catalogue", () => {
  it("lists exactly the permissions the migration inserts", () => {
    const inserted = [...section("permission").matchAll(/\('([^']+)'\)/g)].map(
      (match) => match[1],
    );
    expect(inserted).toEqual([...shopPermissions]);
  });

  it("grants roles only permissions from the catalogue", () => {
    const granted = [migration, staffRoles].flatMap((sql) =>
      [
        ...section("role_permission", sql).matchAll(/\('[^']+', '([^']+)'\)/g),
      ].map((match) => match[1]),
    );
    expect(granted.length).toBeGreaterThan(0);
    for (const permission of granted)
      expect(shopPermissions).toContain(permission);
  });

  it("creates a <module>_staff role for every test staff module", () => {
    const roles = [
      ...section("role", staffRoles).matchAll(/\('([^']+)', '/g),
    ].map((match) => match[1]);
    expect(roles).toEqual(testStaffModules.map(staffRoleId));
  });

  it("uses <resource>:<action> names, no wildcards", () => {
    for (const permission of shopPermissions)
      expect(permission).toMatch(/^[a-z_]+:[a-z_]+$/);
  });
});
