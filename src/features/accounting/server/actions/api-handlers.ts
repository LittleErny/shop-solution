import "server-only";

import { NextResponse } from "next/server";
import type { AccountingResult } from "../../types/invoice";
import {
  createInvoiceForPaidOrder,
  getInvoice,
  listInvoices,
} from "../services/invoices";
import { checkAccountingStaff } from "../session";

// /api/v1/accounting/... (contract: src/features/accounting/contract/openapi.yaml)
//   success: { "data": ... }
//   error:   { "error": { "code", "message", "fieldErrors"? } }  (the shared envelope)
// Storefront's own server code calls createInvoiceForPaidOrder directly instead.

const NO_STORE = { "Cache-Control": "no-store" };

const ACCESS = {
  401: ["UNAUTHENTICATED", "Sign in with the shared shop login."],
  403: [
    "FORBIDDEN",
    "This account may not work with invoices (ACCOUNTING_STAFF_EMAILS).",
  ],
  503: ["IDENTITY_UNAVAILABLE", "The login cannot be checked right now."],
} as const;

function fail(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) {
  return NextResponse.json(
    { error: { code, message, ...(fieldErrors && { fieldErrors }) } },
    { status, headers: NO_STORE },
  );
}

function respond<T>(result: AccountingResult<T>, successStatus = 200) {
  if (result.ok)
    return NextResponse.json(
      { data: result.data },
      { status: successStatus, headers: NO_STORE },
    );
  return fail(result.status, result.code, result.message, result.fieldErrors);
}

async function asStaff(request: Request, run: () => Promise<Response>) {
  const access = await checkAccountingStaff(request.headers);
  if (!access.ok) {
    const [code, message] = ACCESS[access.status];
    return fail(access.status, code, message);
  }
  return run();
}

// GET /api/v1/accounting/invoices?orderId=&customerId=&paymentStatus=
export function listInvoicesHandler(request: Request) {
  return asStaff(request, async () => {
    const params = new URL(request.url).searchParams;
    const filter = Object.fromEntries(
      ["orderId", "customerId", "paymentStatus"]
        .map((key) => [key, params.get(key)] as const)
        .filter(([, value]) => value !== null && value !== ""),
    );
    return respond(await listInvoices(filter));
  });
}

// POST /api/v1/accounting/invoices   body: the paid order (paid-order.schema.ts)
export function createInvoiceHandler(request: Request) {
  return asStaff(request, async () => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return fail(422, "VALIDATION_ERROR", "The body is not valid JSON.");
    }
    return respond(await createInvoiceForPaidOrder(body), 201);
  });
}

type IdContext = { params: Promise<{ invoiceId: string }> };

// GET /api/v1/accounting/invoices/{invoiceId}
export function getInvoiceHandler(request: Request, context: IdContext) {
  return asStaff(request, async () => {
    const { invoiceId } = await context.params;
    let id = invoiceId;
    try {
      id = decodeURIComponent(invoiceId);
    } catch {
      // malformed escape: the ID check in getInvoice answers 422
    }
    return respond(await getInvoice(id));
  });
}
