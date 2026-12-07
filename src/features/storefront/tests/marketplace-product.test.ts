import { describe, expect, it } from "vitest";
import type {
  OfferItem,
  Product as CatalogProduct,
  ProductOffer,
} from "@/features/marketplace";
import {
  cartSnapshotFor,
  findOfferItem,
  toStorefrontProduct,
} from "../utils/marketplace-product";

const IMAGE = (key: string) => ({
  imageKey: key,
  imageUrl: `/api/v1/marketplace/images/${key}`,
});

function item(overrides: Partial<OfferItem>): OfferItem {
  return {
    offerItemId: "item-default",
    productVariantId: "variant-default",
    variantCode: "default",
    label: "Default",
    options: {},
    priceMinor: 8900,
    currency: "EUR",
    stock: 10,
    available: 10,
    availability: "in_stock",
    images: [],
    inheritsImages: true,
    ...overrides,
  };
}

function offer(items: OfferItem[], overrides: Partial<ProductOffer> = {}) {
  return {
    offerId: "offer-1",
    productId: "prod-1",
    sellerId: "seller-1",
    sellerDisplayName: "Campus Goods",
    name: "Headphones",
    description: "Wireless",
    categorySlug: "electronics",
    attributes: {},
    hasVariations: false,
    items,
    variationOptions: [],
    priceMinor: Math.min(...items.map((i) => i.priceMinor)),
    maximumPriceMinor: Math.max(...items.map((i) => i.priceMinor)),
    currency: "EUR",
    stock: 10,
    availability: "in_stock",
    images: [IMAGE("offer")],
    lengthCm: null,
    widthCm: null,
    heightCm: null,
    weightGrams: null,
    status: "active",
    statusReason: null,
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  } as ProductOffer;
}

function catalog(offers: ProductOffer[]): CatalogProduct {
  return {
    productId: "prod-1",
    name: "Headphones",
    description: "Wireless headphones",
    categorySlug: "electronics",
    attributes: { Battery: "40 h" },
    status: "active",
    offers,
  } as CatalogProduct;
}

describe("toStorefrontProduct", () => {
  it("keeps the offerItemId of a single-item listing", () => {
    const product = toStorefrontProduct(catalog([offer([item({})])]));

    expect(product).toMatchObject({
      productId: "prod-1",
      offerItemId: "item-default",
      sellerName: "Campus Goods",
      price: 89,
      inStock: true,
      details: ["Battery: 40 h"],
      offerItems: [
        {
          offerItemId: "item-default",
          price: 89,
          available: 10,
          image: "/api/v1/marketplace/images/offer",
        },
      ],
    });
    expect(product?.variations).toBeUndefined();
  });

  it("lists variations and every item, without a default item id", () => {
    const product = toStorefrontProduct(
      catalog([
        offer(
          [
            item({
              offerItemId: "item-s",
              options: { Size: "S" },
              label: "S",
              priceMinor: 1000,
              images: [IMAGE("small")],
            }),
            item({
              offerItemId: "item-m",
              options: { Size: "M" },
              label: "M",
              priceMinor: 1200,
              available: 0,
            }),
          ],
          {
            hasVariations: true,
            variationOptions: [{ name: "Size", values: ["S", "M"] }],
          },
        ),
      ]),
    );

    expect(product?.offerItemId).toBeUndefined();
    expect(product?.variations).toEqual([
      { label: "Size", options: ["S", "M"] },
    ]);
    expect(product?.price).toBe(10);
    expect(product?.offerItems?.map((i) => [i.offerItemId, i.image])).toEqual([
      ["item-s", "/api/v1/marketplace/images/small"],
      ["item-m", "/api/v1/marketplace/images/offer"],
    ]);
  });

  it("is out of stock when no item can be bought, and null without offers", () => {
    expect(
      toStorefrontProduct(catalog([offer([item({ available: 0 })])]))?.inStock,
    ).toBe(false);
    expect(toStorefrontProduct(catalog([]))).toBeNull();
  });
});

describe("findOfferItem", () => {
  const product = {
    variations: [
      { label: "Colour", options: ["Black", "Blue"] },
      { label: "Size", options: ["S", "M"] },
    ],
    offerItems: [
      {
        offerItemId: "black-s",
        options: { Colour: "Black", Size: "S" },
        label: "Black / S",
        price: 10,
        available: 3,
        image: null,
      },
      {
        offerItemId: "blue-m",
        options: { Colour: "Blue", Size: "M" },
        label: "Blue / M",
        price: 12,
        available: 1,
        image: null,
      },
    ],
  };

  it("picks the item whose options match every choice", () => {
    expect(
      findOfferItem(product, { Colour: "Blue", Size: "M" })?.offerItemId,
    ).toBe("blue-m");
  });

  it("has no item while a choice is missing or for a combination not sold", () => {
    expect(findOfferItem(product, { Colour: "Blue" })).toBeUndefined();
    expect(
      findOfferItem(product, { Colour: "Blue", Size: "S" }),
    ).toBeUndefined();
  });

  it("uses the only item of a listing without variations", () => {
    const single = { offerItems: [product.offerItems[0]] };
    expect(findOfferItem(single, {})?.offerItemId).toBe("black-s");
  });
});

describe("cartSnapshotFor", () => {
  it("copies what the cart shows, with the variant label for variants", () => {
    expect(
      cartSnapshotFor(
        {
          name: "T-shirt",
          sellerName: "Campus Goods",
          category: "fashion",
          images: ["/img/listing.jpg"],
        },
        {
          offerItemId: "blue-m",
          options: { Colour: "Blue" },
          label: "Blue",
          price: 12,
          available: 4,
          image: null,
        },
      ),
    ).toEqual({
      name: "T-shirt",
      sellerName: "Campus Goods",
      category: "fashion",
      price: 12,
      image: "/img/listing.jpg",
      variantLabel: "Blue",
      available: 4,
      offered: true,
    });
  });
});
