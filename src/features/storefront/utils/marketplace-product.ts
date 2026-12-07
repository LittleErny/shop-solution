/**
 * Maps Marketplace's public catalog read (`getProduct`) onto the Storefront
 * product model, keeping every sellable `OfferItem` so the cart and the order
 * API get a real `offerItemId` for the variant the customer chose.
 */

import type {
  OfferItem,
  Product as CatalogProduct,
  ProductOffer,
} from "@/features/marketplace";
import type {
  CartLineSnapshot,
  Product,
  ProductOfferItem,
  ProductVariation,
} from "@/features/storefront/types/product";

const toEuro = (minor: number) => minor / 100;

function toOfferItem(item: OfferItem, offer: ProductOffer): ProductOfferItem {
  return {
    offerItemId: item.offerItemId,
    options: item.options,
    label: item.label,
    price: toEuro(item.priceMinor),
    available: Math.max(0, item.available),
    image: item.images[0]?.imageUrl ?? offer.images[0]?.imageUrl ?? null,
  };
}

/**
 * The Storefront product for a Marketplace product, built from its cheapest
 * public offer (Marketplace sorts offers by price). `null` when no shop sells
 * it right now.
 */
export function toStorefrontProduct(catalog: CatalogProduct): Product | null {
  const offer = catalog.offers[0];
  if (!offer || offer.items.length === 0) return null;

  const offerItems = offer.items.map((item) => toOfferItem(item, offer));
  const variations: ProductVariation[] = offer.hasVariations
    ? offer.variationOptions
        .filter((option) => option.values.length > 0)
        .map((option) => ({ label: option.name, options: option.values }))
    : [];

  return {
    productId: catalog.productId,
    // A single item can be added straight away; with variations the
    // customer's choice picks the item.
    ...(offerItems.length === 1
      ? { offerItemId: offerItems[0].offerItemId }
      : {}),
    name: catalog.name,
    sellerName: offer.sellerDisplayName,
    category: catalog.categorySlug,
    price: toEuro(offer.priceMinor),
    images: offer.images.map((image) => image.imageUrl),
    summary: catalog.description,
    description: catalog.description,
    details: Object.entries(catalog.attributes).map(
      ([name, value]) => `${name}: ${value}`,
    ),
    ...(variations.length > 0 ? { variations } : {}),
    inStock: offerItems.some((item) => item.available > 0),
    offerItems,
  };
}

/**
 * The item matching the customer's choices: the only item when there is one,
 * otherwise the item whose options equal every chosen value. `undefined`
 * while a choice is missing or when no item has that combination.
 */
export function findOfferItem(
  product: Pick<Product, "offerItems" | "variations">,
  selections: Readonly<Record<string, string>>,
): ProductOfferItem | undefined {
  const items = product.offerItems ?? [];
  const groups = product.variations ?? [];
  if (groups.length === 0) return items.length === 1 ? items[0] : undefined;
  if (groups.some((group) => !selections[group.label])) return undefined;
  return items.find((item) =>
    groups.every(
      (group) => item.options[group.label] === selections[group.label],
    ),
  );
}

/** What a cart line shows for this Marketplace item. */
export function cartSnapshotFor(
  product: Pick<Product, "name" | "sellerName" | "category" | "images">,
  item: ProductOfferItem,
): CartLineSnapshot {
  return {
    name: product.name,
    sellerName: product.sellerName,
    category: product.category,
    price: item.price,
    image: item.image ?? product.images[0] ?? null,
    variantLabel: Object.keys(item.options).length > 0 ? item.label : null,
    available: item.available,
    offered: true,
  };
}
