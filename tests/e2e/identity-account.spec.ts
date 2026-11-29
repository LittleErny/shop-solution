// /account: the signed-in user's own account (Admin & Identity). Needs the
// same app setup as identity-step-a.spec.ts.
import { expect, resetIdentity, test } from "./fixtures/identity";
import { testCustomer } from "../../src/features/admin-identity/utils/test-accounts";

test.beforeAll(async ({ request, baseURL }) => {
  await resetIdentity(request, baseURL!);
});

test("a visitor is sent to the login", async ({ page }) => {
  const response = await page.request.get("/account", { maxRedirects: 0 });
  expect(response.headers().location).toBe("/login?next=%2Faccount");
});

test("shows the account, this device and the sign-out", async ({
  asCustomer,
}) => {
  const page = await asCustomer();
  await page.goto("/account");
  await expect(
    page.getByRole("heading", { name: "Your account" }),
  ).toBeVisible();
  await expect(page.getByText(testCustomer.email)).toBeVisible();
  await expect(page.getByText("This device")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign out", exact: true }),
  ).toBeVisible();
});

test("a wrong current password shows an error and changes nothing", async ({
  asCustomer,
}) => {
  const page = await asCustomer();
  await page.goto("/account");
  await page.getByLabel("Current password").fill("not-the-password");
  await page.getByLabel("New password").fill("a-new-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "The current password is not correct. Nothing was changed.",
  );
  await expect(page.getByLabel("Current password")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
});
