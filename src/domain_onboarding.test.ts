import test from "node:test";
import assert from "node:assert/strict";
import { onboardingBody } from "./domain_onboarding.ts";

test("the checkout-facing onboarding decision keeps dispatch data with the work order", () => {
  const parsed = onboardingBody.parse({ domain: "shop.example.com", storefrontUrl: "https://storefront.example.com", technicianId: "tech-17", workOrderId: "wo-1042", photoCount: 3 });
  assert.equal(parsed.workOrderId, "wo-1042");
  assert.equal(parsed.photoCount, 3);
});
