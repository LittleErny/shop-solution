import "server-only";
import { randomInt, randomUUID } from "node:crypto";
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
  return db.$transaction(async (tx) => {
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

    const offerItems = await tx.offerItem.findMany({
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
            seller: { select: { displayName: true } },
            product: {
              select: {
                name: true,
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

    const lineInputs = Array.from(quantityByOfferItem.entries()).map(
      ([offerItemId, quantity]) => {
        const offerItem = offerItemMap.get(offerItemId)!;
        const totalMinor = offerItem.priceMinor * quantity;
        return {
          offerItemId,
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
    const shippingMinor = shippingMethod.priceMinor;
    const discountTotalMinor = Math.min(
      input.discountMinor,
      itemsSubtotalMinor,
    );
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
          create: lineInputs,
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
      },
    });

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
