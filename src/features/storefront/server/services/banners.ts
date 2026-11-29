/**
 * Banners — single entry point for homepage banner content (hero and the
 * promotional cards under it).
 *
 * Flow: Marketing API (future) → adapter → Banner (src/data/banners) → UI.
 * HeroBanner and PromoCards only receive Banners, so changing the source does
 * not touch them.
 *
 * Now: the approved content is local (mockHeroBanner, mockPromoCards).
 *
 * Marketing integration (once its OpenAPI is available):
 *   1. Add the Marketing banner call to a client in src/services/ (or
 *      src/lib/marketing-api.ts), validating the response.
 *   2. Map the banner Marketing marks for the homepage hero to Banner
 *      (headline, subheadline, imageUrl, targetUrl, targetLabel).
 *   3. Return it from loadHeroBanner() / loadPromoCards(). If the call fails
 *      or nothing is scheduled, return the local defaults below: they are the
 *      shop's standing presentation, not campaigns, so no promotion is invented.
 */

import {
  mockHeroBanner,
  mockPromoCards,
  type Banner,
} from "@/features/storefront/data/banners";

export async function loadHeroBanner(): Promise<Banner> {
  return mockHeroBanner;
}

export async function loadPromoCards(): Promise<Banner[]> {
  return mockPromoCards;
}
