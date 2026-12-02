import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { validateDiscount } from "@/features/marketing/server";
import { db } from "@/server/db";
import type { PlaceOrderInput } from "../../schemas/order.schema";

export interface PersistedOrderResult {
  persisted: true;
  orderId: string;
  customerId: string;
  cartId: string;
  currency: string;
  itemsSubtotalMinor: number;
  shippingMinor: number;
  discountTotalMinor: number;
  taxTotalMinor: number;
  grandTotalMinor: number;
  paymentReference: string;
  placedAt: string;
}

export interface UnpersistedOrderResult {
  persisted: false;
  reason: "no_catalog_items";
}

const SHIPPING_METHOD_DEFAULTS = {
  STANDARD: {
    id: "STANDARD",
    carrierCode: "DHL",
    name: "Standard Parcel Delivery",
    minDeliveryDays: 2,
    maxDeliveryDays: 4,
    priceMinor: 0,
    currency: "EUR",
  },
  EXPRESS: {
    id: "EXPRESS",
    carrierCode: "UPS",
    name: "Express Priority",
    minDeliveryDays: 1,
    maxDeliveryDays: 2,
    priceMinor: 990,
    currency: "EUR",
  },
} as const;

const VAT_BASIS_POINTS = 1900;

function includedVatMinor(grossMinor: number): number {
  if (grossMinor <= 0) return 0;
  return Math.round((grossMinor * 19) / 119);
}

function generateOrderNumber(): string {
  return String(randomInt(100000, 1000000));
}

export async function createPersistedCustomerOrder(
  customerId: string,
  input: PlaceOrderInput,
): Promise<PersistedOrderResult | UnpersistedOrderResult> {
  const requestedOfferItemIds = Array.from(
    new Set(
      input.items
        .map((item) => item.offerItemId)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  if (requestedOfferItemIds.length === 0) {
    return { persisted: false, reason: "no_catalog_items" };
  }

  const offerItems = await db.offerItem.findMany({
    where: {
      id: { in: requestedOfferItemIds },
      active: true,
    },
    include: {
      productVariant: {
        select: { label: true },
      },
      offer: {
        select: {
          id: true,
          sellerId: true,
          seller: { select: { displayName: true } },
          product: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: { select: { slug: true } },
            },
          },
        },
      },
    },
  });

  const offerItemMap = new Map(offerItems.map((item) => [item.id, item]));
  const quantityByOfferItem = new Map<string, number>();

  for (const item of input.items) {
    if (!item.offerItemId || !offerItemMap.has(item.offerItemId)) {
      continue;
    }
    const prev = quantityByOfferItem.get(item.offerItemId) ?? 0;
    quantityByOfferItem.set(
      item.offerItemId,
      Math.min(99, prev + item.quantity),
    );
  }

  if (quantityByOfferItem.size === 0) {
    return { persisted: false, reason: "no_catalog_items" };
  }

  const methodDefaults = SHIPPING_METHOD_DEFAULTS[input.shippingMethodCode];
  const lineInputs = Array.from(quantityByOfferItem.entries()).map(
    ([offerItemId, quantity]) => {
      const offerItem = offerItemMap.get(offerItemId)!;
      const totalMinor = offerItem.priceMinor * quantity;
      return {
        offerItemId,
        productId: offerItem.offer.product.id,
        categoryId: offerItem.offer.product.categoryId,
        offerId: offerItem.offer.id,
        sellerId: offerItem.offer.sellerId,
        productName: offerItem.offer.product.name,
        variantLabel: offerItem.productVariant.label,
        categorySlug: offerItem.offer.product.category.slug,
        sellerDisplayName: offerItem.offer.seller.displayName,
        quantity,
        unitPriceMinor: offerItem.priceMinor,
        taxRateBasisPoints: VAT_BASIS_POINTS,
        taxMinor: includedVatMinor(totalMinor),
        totalMinor,
      };
    },
  );

  const itemsSubtotalMinor = lineInputs.reduce(
    (sum, line) => sum + line.totalMinor,
    0,
  );

  // Re-validate discount directly via Marketing's server service before writing the order
  const normalizedCode = input.discountCode?.trim();
  const discountValidation = await validateDiscount({
    ...(normalizedCode ? { code: normalizedCode } : {}),
    customerId,
    currency: methodDefaults.currency,
    items: lineInputs.map((line) => ({
      productId: line.productId,
      categoryId: line.categoryId,
      offerId: line.offerId,
      sellerId: line.sellerId,
      unitPrice: Number((line.unitPriceMinor / 100).toFixed(2)),
      quantity: line.quantity,
    })),
  });

  const rawDiscountMinor = discountValidation.valid
    ? Math.round(discountValidation.discountTotal * 100)
    : 0;
  const discountTotalMinor = Math.min(
    Math.max(0, rawDiscountMinor),
    itemsSubtotalMinor,
  );

  return db.$transaction(async (tx) => {
    const shippingMethod = await tx.shippingMethod.upsert({
      where: { id: methodDefaults.id },
      update: {},
      create: methodDefaults,
    });

    const existingCart = await tx.cart.findFirst({
      where: {
        customerId,
        order: { is: null },
      },
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    });

    const cart =
      existingCart ??
      (await tx.cart.create({
        data: {
          customerId,
          currency: shippingMethod.currency,
        },
        select: { id: true },
      }));

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cartItem.createMany({
      data: Array.from(quantityByOfferItem.entries()).map(
        ([offerItemId, quantity]) => ({
          cartId: cart.id,
          offerItemId,
          quantity,
        }),
      ),
    });

    const shippingMinor = shippingMethod.priceMinor;
    const grandTotalMinor = Math.max(
      0,
      itemsSubtotalMinor - discountTotalMinor + shippingMinor,
    );
    const taxTotalMinor = includedVatMinor(grandTotalMinor);

    const orderNum = generateOrderNumber();
    const orderId = `O-${orderNum}`;
    const paymentReference = `PAY-${orderNum}-${randomUUID().slice(0, 6)}`;
    const now = new Date();

    const createdOrder = await tx.order.create({
      data: {
        id: orderId,
        cartId: cart.id,
        customerId,
        status: "PLACED",
        currency: shippingMethod.currency,
        itemsSubtotalMinor,
        shippingMinor,
        discountTotalMinor,
        taxTotalMinor,
        grandTotalMinor,
        shippingMethodId: shippingMethod.id,
        placedAt: now,
        deliveryAddress: {
          create: {
            recipientName: input.shippingAddress.recipientName,
            street: input.shippingAddress.street,
            postalCode: input.shippingAddress.postalCode,
            city: input.shippingAddress.city,
            country: input.shippingAddress.country,
          },
        },
        lines: {
          create: lineInputs.map((line) => ({
            offerItemId: line.offerItemId,
            productName: line.productName,
            variantLabel: line.variantLabel,
            categorySlug: line.categorySlug,
            sellerDisplayName: line.sellerDisplayName,
            quantity: line.quantity,
            unitPriceMinor: line.unitPriceMinor,
            taxRateBasisPoints: line.taxRateBasisPoints,
            taxMinor: line.taxMinor,
            totalMinor: line.totalMinor,
          })),
        },
        payments: {
          create: {
            operationKey: randomUUID(),
            provider: input.paymentMethod.slice(0, 64),
            providerReference: paymentReference,
            status: "CONFIRMED",
            amountMinor: grandTotalMinor,
            confirmedAt: now,
          },
        },
      },
      select: {
        id: true,
        customerId: true,
        cartId: true,
        currency: true,
        itemsSubtotalMinor: true,
        shippingMinor: true,
        discountTotalMinor: true,
        taxTotalMinor: true,
        grandTotalMinor: true,
        placedAt: true,
        lines: {
          select: {
            id: true,
            offerItemId: true,
          },
        },
      },
    });

    if (discountTotalMinor > 0) {
      let promotionId = discountValidation.promotionId ?? null;
      let codeId: string | null = null;
      let label = normalizedCode || "Promotion";

      if (discountValidation.appliedBy === "code" && normalizedCode) {
        const codeRow = await tx.discountCode.findUnique({
          where: { code: normalizedCode.toUpperCase() },
          select: {
            id: true,
            promotionId: true,
            promotion: { select: { name: true } },
          },
        });
        if (codeRow) {
          codeId = codeRow.id;
          promotionId = codeRow.promotionId;
          label = codeRow.promotion.name;
        }
      } else if (promotionId) {
        const promoRow = await tx.promotion.findUnique({
          where: { id: promotionId },
          select: { name: true },
        });
        if (promoRow) {
          label = promoRow.name;
        }
      }

      if (promotionId) {
        const orderDiscount = await tx.orderDiscount.create({
          data: {
            orderId: createdOrder.id,
            promotionId,
            codeId,
            label,
            appliedMinor: discountTotalMinor,
            shippingMinor: 0,
            appliedAt: now,
          },
          select: { id: true },
        });

        const productIdByOfferItemId = new Map(
          lineInputs.map((line) => [line.offerItemId, line.productId]),
        );
        const discountByProductId = new Map(
          discountValidation.items.map((item) => [
            item.productId,
            Math.round(item.discount * 100),
          ]),
        );

        const allocations = createdOrder.lines
          .map((line) => {
            const productId = productIdByOfferItemId.get(line.offerItemId);
            const amountMinor = productId
              ? (discountByProductId.get(productId) ?? 0)
              : 0;
            return {
              discountId: orderDiscount.id,
              orderId: createdOrder.id,
              orderLineId: line.id,
              amountMinor,
            };
          })
          .filter((alloc) => alloc.amountMinor > 0);

        if (allocations.length > 0) {
          await tx.orderDiscountAllocation.createMany({ data: allocations });
        }
      }
    }

    return {
      persisted: true,
      orderId: createdOrder.id,
      customerId: createdOrder.customerId,
      cartId: createdOrder.cartId,
      currency: createdOrder.currency,
      itemsSubtotalMinor: createdOrder.itemsSubtotalMinor,
      shippingMinor: createdOrder.shippingMinor,
      discountTotalMinor: createdOrder.discountTotalMinor,
      taxTotalMinor: createdOrder.taxTotalMinor,
      grandTotalMinor: createdOrder.grandTotalMinor,
      paymentReference,
      placedAt: createdOrder.placedAt.toISOString(),
    };
  });
}
