import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shopPermissions } from "../types/shop-permission";

// Catalogue migrations in the order they apply. Add each new one here.
const migrations = [
  "20261129120000_admin_identity_permission_catalog",
  "20261130120000_accounting_permissions",
].map((name) =>
  readFileSync(
    new URL(
      `../../../../prisma/migrations/${name}/migration.sql`,
      import.meta.url,
    ),
    "utf8",
  ),
);

function section(migration: string, table: string) {
  const start = migration.indexOf(`INSERT INTO "${table}"`);
  if (start < 0) return "";
  return migration.slice(start, migration.indexOf("ON CONFLICT", start));
}

const inserted = (table: string, pattern: RegExp) =>
  migrations.flatMap((migration) =>
    [...section(migration, table).matchAll(pattern)].map((match) => match[1]),
  );

describe("permission catalogue", () => {
  it("lists exactly the permissions the migrations insert", () => {
    expect(inserted("permission", /\('([^']+)'\)/g)).toEqual([
      ...shopPermissions,
    ]);
  });

  it("grants roles only permissions from the catalogue", () => {
    const granted = inserted("role_permission", /\('[^']+', '([^']+)'\)/g);
    expect(granted.length).toBeGreaterThan(0);
    for (const permission of granted)
      expect(shopPermissions).toContain(permission);
  });

  it("gives the accountant role exactly invoices:read and invoices:write", () => {
    const grants = migrations.flatMap((migration) =>
      [
        ...section(migration, "role_permission").matchAll(
          /\('accountant', '([^']+)'\)/g,
        ),
      ].map((match) => match[1]),
    );
    expect(grants).toEqual(["invoices:read", "invoices:write"]);
  });

  it("uses <resource>:<action> names, no wildcards", () => {
    for (const permission of shopPermissions)
      expect(permission).toMatch(/^[a-z_]+:[a-z_]+$/);
  });
});
